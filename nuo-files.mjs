import { splitNuo } from "./nuo-accounts.mjs";

// Only merge recognisable v5 tables from one snapshot. Never concatenate raw JSON
// or infer a person's identity from their name, a filename or a position.
const tables = [
  "characters", "messages", "users", "chatSettings", "groupChats", "imageStore", "stickerStore",
  "worldBooks", "memory", "summaryEntries", "tmSessions", "tmStories", "userPosts",
  "globalSettings", "forumData", "forumItems",
];
const fields = new Set([...tables, "data", "structuredDB", "indexedDB", "localStorage",
  "version", "metadata", "timestamp", "manifest", "stores", "tables", "files", "parts",
  "chunk", "chunks", "chunkIndex", "totalChunks", "index", "part", "total", "records",
  "rows", "items", "table", "tableName", "storeName", "store", "value", "key", "id",
  "_id", "name", "characterId", "userId", "sender", "text", "content", "compressed",
  "encrypted", "payload", "iv", "salt", "hash", "blob", "type", "dbName"]);
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
const id = (v) => ["string", "number"].includes(typeof v) ? String(v) : "";

// A support summary contains only predefined labels and counts. Object keys and
// paths may themselves contain private identifiers, so never print them verbatim.
function shape(v, depth = 0) {
  if (depth > 2) return Array.isArray(v) ? "[]" : typeof v;
  if (Array.isArray(v)) return v.length ? "[" + shape(v[0], depth + 1) + "]" : "[]";
  if (!object(v)) return v === null ? "null" : typeof v;
  const keys = Object.keys(v);
  const known = keys.filter((k) => fields.has(k)).sort();
  const labels = known.slice(0, 12).map((k) =>
    ["data", "records", "items", "value", "structuredDB"].includes(k) ? k + "=" + shape(v[k], depth + 1) : k);
  if (labels.length < keys.length) labels.push("其他字段");
  return "{" + labels.join(",") + "}";
}

const pathOf = (f) => f.webkitRelativePath || f.name;
function tableOf(file) {
  const parts = pathOf(file).replace(/\.json$/i, "").split("/");
  const stem = parts.pop().replace(/^(?:data[._-])?structuredDB[._-]/i, "")
    .replace(/[._-](?:(?:part|chunk|page)[._-]?)?\d+$/i, "");
  return tables.find((k) => k.toLowerCase() === stem.toLowerCase()) ||
    tables.find((k) => k === parts.at(-1));
}
function unpack(root, file) {
  const key = root?.storeName ?? root?.tableName ?? root?.store ?? root?.table;
  const db = root?.data?.structuredDB ?? root?.structuredDB ??
    (object(root?.data) ? root.data : root);
  if (object(db)) {
    const entries = tables.filter((k) => Array.isArray(db[k])).map((k) => [k, db[k]]);
    if (entries.length) return entries;
  }
  const table = tables.includes(key) ? key : tableOf(file);
  if (table) {
    const rows = [root, root?.[table], root?.records, root?.rows, root?.items, root?.data]
      .find(Array.isArray);
    if (rows) return [[table, rows]];
    if (object(root) && (root.id != null || root._id != null)) return [[table, [root]]];
    return [];
  }
  return [];
}

async function read(file, index) {
  try {
    return JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
  } catch {
    throw Error("第 " + (index + 1) + " 个 JSON 无法读取。请确认文件已完整下载，未被截断或压缩。");
  }
}

// A users row describes a profile, not a snapshot. Match only explicit identifiers.
// A numeric id can also be an alias of a uid, unless two profiles claim it.
function selectAccount(db, ctx, stats) {
  const profiles = new Map(), aliases = new Map();
  const claim = (key, owner) => {
    if (!key) return;
    aliases.set(key, aliases.has(key) && aliases.get(key) !== owner ? null : owner);
  };
  for (const u of db.users || []) {
    const owner = id(u.uid) || id(u.userId) || id(u.id) || id(u._id);
    if (!owner) continue;
    for (const alias of [u.uid, u.userId, u.id ?? u._id]) claim(id(alias), owner);
    const prev = profiles.get(owner);
    if (!prev || Number(u._rev) > Number(prev._rev || 0)) profiles.set(owner, u);
  }
  const ownerOf = (row) => {
    const key = id(row.userId);
    return aliases.has(key) ? aliases.get(key) ?? "" : key;
  };
  const owners = new Set(profiles.keys());
  const scoped = ["messages", "chatSettings", "groupChats", "characters", "memory", "summaryEntries",
    "tmSessions", "tmStories", "userPosts", "worldBooks"];
  const counts = new Map();
  let unmarked = 0;
  for (const key of scoped) {
    for (const row of db[key] || []) {
      const owner = ownerOf(row);
      if (owner) owners.add(owner);
      if (key === "messages") {
        if (!owner) unmarked++;
        counts.set(owner, (counts.get(owner) || 0) + 1);
      }
    }
  }
  const multi = owners.size > 1;
  stats.push(`账号标识 ${owners.size} 个，未标明账号的聊天 ${unmarked} 条。`);
  if (!multi) {
    const profile = profiles.get(owners.values().next().value) || (db.users?.length === 1 ? db.users[0] : null);
    if (!profile && db.users?.length) ctx.notes.push("未能确认用户身份，本次不附带用户资料。");
    db.users = profile ? [profile] : [];
    return;
  }
  // Unmarked messages may be reviewed on their own, never copied to every account.
  if (unmarked) owners.add("");
  const choices = [...owners].sort((a, b) => (counts.get(b) || 0) - (counts.get(a) || 0));
  ctx.accountMenu = choices.map((key, i) => ({
    value: "account:" + key,
    label: (key ? "用户 " + (i + 1) + (profiles.get(key)?.name ? " · " + profiles.get(key).name : "")
      : "未标明用户（单独查看）") + " · 聊天 " + (counts.get(key) || 0) + " 条",
  }));
  if (ctx.options.account === "all")
    return { parts: splitNuo(db, ctx, choices, profiles, ownerOf) };
  const selected = choices.find((key) => ctx.options.account === "account:" + key);
  if (selected === undefined) {
    if (ctx.action !== "scan") throw Error("发现多个用户，请先选择要恢复的账号。");
    return ctx.accountMenu;
  }
  const profile = profiles.get(selected);
  db.users = profile ? [profile] : [];
  const total = db.messages.length;
  let unassigned = 0;
  for (const key of [...scoped, "imageStore", "stickerStore"]) {
    if (!db[key]) continue;
    const shared = ["characters", "worldBooks", "imageStore", "stickerStore"].includes(key);
    db[key] = db[key].filter((r) => {
      if (!id(r.userId) && shared) return true;
      const owner = ownerOf(r);
      if (!owner && selected && key !== "messages") unassigned++;
      return owner === selected;
    });
  }
  ctx.notes.push("只恢复所选账号的记录，其他分组的 " + (total - db.messages.length) +
    " 条聊天未合并。无账号标记的角色、世界书和图片按共享资料处理。");
  if (unassigned) ctx.notes.push("另有 " + unassigned + " 条非聊天记录无法确认账号，未纳入当前分组。");
  if (!selected) ctx.notes.push("这些聊天没有明确的账号标记，不附带用户身份。请仔细核对归属。");
  // Light mode reads the avatar rows in a second pass.
  ctx.acceptImage = (row) => !id(row.userId) || ownerOf(row) === selected;
}

function collectChats(db, ctx, stats) {
  const people = new Set();
  for (const c of db.characters) {
    if (!id(c.id) || !c.id || people.has(id(c.id)) || !id(c.name))
      throw Error("角色编号重复或缺少编号、名字。请勿混选多个备份。");
    people.add(id(c.id));
  }
  const groups = new Map(), conflicts = new Set();
  let invalid = 0;
  for (const row of db.groupChats || []) {
    const list = Array.isArray(row.groups) ? row.groups : Array.isArray(row.members) ? [row] : null;
    if (!list) { invalid++; continue; }
    for (const g of list) {
      const key = id(g?.id);
      if (!key) { invalid++; continue; }
      if (people.has(key) || (groups.has(key) && JSON.stringify(groups.get(key)) !== JSON.stringify(g))) {
        conflicts.add(key);
        groups.delete(key);
      } else if (!conflicts.has(key)) groups.set(key, g);
    }
  }
  db.groupChats = groups.size ? [{ groups: [...groups.values()] }] : [];
  const ids = new Set();
  let missing = 0, sender = 0, duplicate = 0;
  db.messages = db.messages.filter((m) => {
    const group = id(m.groupId);
    const key = group || id(m.characterId);
    if (conflicts.has(key) || (!groups.has(key) && (group || !people.has(key)))) {
      missing++;
      return false;
    }
    if (m.sender == null) { sender++; return false; }
    if (group) m.characterId = group;
    const mid = m._id != null ? "nuo_" + m._id : id(m.id);
    if (mid && ids.has(mid)) { duplicate++; return false; }
    if (mid) ids.add(mid);
    return true;
  });
  stats.push(`所选范围内可匹配聊天 ${db.messages.length} 条，群聊 ${groups.size} 个。`);
  if (invalid || conflicts.size || missing || sender || duplicate) {
    const warning = `群聊结构异常 ${invalid} 条，群聊编号冲突 ${conflicts.size} 个。找不到对应会话 ${missing} 条，缺少发送方 ${sender} 条，重复编号 ${duplicate} 条。`;
    stats.push(warning);
    ctx.notes.push(warning + " 上述异常记录未计入试读结果。请核对后再决定是否部分恢复。");
    ctx.partial = true;
    if (ctx.action !== "scan" && !ctx.options.allowPartial) throw Error(warning + " 请先确认是否部分恢复。");
  }
}

export async function readNuoFiles(ctx, input) {
  const files = input.filter((f) => /\.json$/i.test(f.name) && !f.name.startsWith("._"));
  if (!files.length) throw Error("请选择同一次备份的原始 JSON 文件或文件夹，无需压缩。");
  const order = new Intl.Collator("en", { numeric: true });
  files.sort((a, b) => order.compare(pathOf(a), pathOf(b)));
  const db = Object.create(null), shapes = new Map(), imageFiles = new Set();
  const scan = ctx.action === "scan", light = ctx.options.light;
  ctx.acceptImage = null;
  ctx.partial = false;
  const stats = [];
  let used = 0, empty = 0;
  const summary = () => [
    "JSON " + files.length + " 个，识别 " + used + " 个。",
    ...stats,
    ...[...shapes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([s, n]) => n + " × " + s),
  ].join("\n");
  try {
    for (const [i, file] of files.entries()) {
      ctx.progress(Math.floor(40 * i / files.length), "正在读取 JSON " + (i + 1) + " / " + files.length);
      const root = await read(file, i);
      const entries = unpack(root, file);
      const signature = entries.length ? entries.map(([k]) => k).join(" + ") : shape(root);
      shapes.set(signature, (shapes.get(signature) || 0) + 1);
      if (root?.userProfile || root?.app === "LINK" || root?.format === "ai-phone-backup")
        throw Error("混入了其他应用的备份，请只选择糯叽机的 JSON。");
      if (!entries.length) {
        if (Array.isArray(root) && !root.length) empty++;
        continue;
      }
      used++;
      for (const [key, rows] of entries) {
        if (key === "imageStore" && (scan || light)) {
          imageFiles.add(i);
          continue;
        }
        const dest = (db[key] ??= []);
        for (const row of rows) {
          if (!object(row)) throw Error(key + " 表的记录结构无法识别。");
          dest.push(row);
        }
      }
    }
    db.messages ??= [];
    stats.push(`用户记录 ${db.users?.length || 0} 条，群聊表记录 ${db.groupChats?.length || 0} 条，角色 ${db.characters?.length || 0} 个，聊天 ${db.messages.length} 条。`);
    if (!db.characters?.length) throw Error("没有识别到非空的角色表。请确认已选中整份备份，保留原目录和文件名。");
    const result = selectAccount(db, ctx, stats);
    if (Array.isArray(result)) return { accounts: result, diagnostic: summary() };
    const parts = result?.parts || [db];
    if (!result && !db.characters.length) throw Error("该账号没有可用的角色，请选择其他账号。");
    // Preserve source order on ties, regardless of browser selection order.
    const time = (m) => {
      const t = m.timestamp || m.time;
      return Number(t) || Date.parse(t);
    };
    const avatars = new Map();
    for (const part of parts) {
      collectChats(part, ctx, stats);
      if (part.messages.every((m) => Number.isFinite(time(m))))
        part.messages.sort((a, b) => time(a) - time(b));
      if (scan || !light || !imageFiles.size) continue;
      part.imageStore = [];
      for (const row of [...part.characters, ...part.users]) {
        const ref = row.imageRef || row.avatarRef || row.avatar;
        const key = id(ref?.id ?? ref?.ref ?? ref?.imageRef ?? ref);
        if (!key || /^(data:|https?:)/i.test(key)) continue;
        if (!avatars.has(key)) avatars.set(key, new Set());
        avatars.get(key).add(part);
      }
    }
    // A single extra pass retains only the avatars belonging to each profile.
    for (const i of imageFiles) {
      if (!avatars.size) break;
      for (const [key, rows] of unpack(await read(files[i], i), files[i])) {
        if (key !== "imageStore") continue;
        for (const row of rows) {
          const targets = avatars.get(id(row?.id));
          if (!targets) continue;
          for (const part of targets) {
            const accepts = part.accepts || ctx.acceptImage;
            if (accepts && !accepts(row)) continue;
            part.imageStore.push(row);
            targets.delete(part);
          }
          if (!targets.size) avatars.delete(id(row.id));
        }
      }
    }
    ctx.diagnostic = summary();
    ctx.notes.push("共 " + files.length + " 个 JSON，识别 " + used + " 个，未识别 " + (files.length - used) +
      " 个（空数组 " + empty + " 个，其他结构 " + (files.length - used - empty) + " 个）。请核对角色和聊天数量，未识别的文件不会迁移。");
    if (!parts.some((part) => part.messages.length)) ctx.notes.push("未识别到聊天记录。若原本有聊天，请暂停导入。");
    return result || db;
  } catch (error) {
    error.diagnostic = summary();
    throw error;
  }
}
