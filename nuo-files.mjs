// Only merge recognisable v5 tables from one snapshot. Never concatenate raw JSON
// or infer a person's identity from their name, a filename or a position.
const tables = [
  "characters", "messages", "users", "groupChats", "imageStore", "stickerStore",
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

export async function readNuoFiles(ctx, input) {
  const files = input.filter((f) => /\.json$/i.test(f.name) && !f.name.startsWith("._"));
  if (!files.length) throw Error("请选择同一次备份的原始 JSON 文件或文件夹，无需压缩。");
  const order = new Intl.Collator("en", { numeric: true });
  files.sort((a, b) => order.compare(pathOf(a), pathOf(b)));
  const db = Object.create(null), shapes = new Map(), imageFiles = new Set();
  const scan = ctx.action === "scan", light = ctx.options.light;
  let used = 0;
  const summary = () => [
    "JSON " + files.length + " 个，识别 " + used + " 个。",
    ...[...shapes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s, n]) => n + " × " + s),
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
      if (!entries.length) continue;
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
    if (!db.characters?.length) throw Error("没有识别到非空的角色表。请确认已选中整份备份，保留原目录和文件名。");
    const people = new Set();
    for (const c of db.characters) {
      if (!id(c.id) || !c.id || people.has(id(c.id)) || !id(c.name))
        throw Error("角色编号重复或缺少编号、名字。请勿混选多个备份。");
      people.add(id(c.id));
    }
    if (db.users?.length > 1 || db.groupChats?.length > 1)
      throw Error("发现多份用户或群聊表，无法安全确定归属。请只选同一账号的一次备份。");
    for (const group of db.groupChats?.[0]?.groups || []) {
      if (!id(group?.id) || people.has(id(group.id)))
        throw Error("群聊编号缺失或与其他会话冲突。请检查群聊分片。");
      people.add(id(group.id));
    }
    const ids = new Set(), owners = new Set();
    for (const m of db.messages || []) {
      if (!people.has(id(m.characterId)) || m.sender == null)
        throw Error("有聊天找不到对应角色、群聊或发送方。请检查角色和群聊分片是否齐全。");
      if (id(m.userId)) owners.add(id(m.userId));
      if (owners.size > 1) throw Error("聊天来自多个用户，请只选择同一账号的备份。");
      const key = m._id != null ? "nuo_" + m._id : id(m.id);
      if (key && ids.has(key)) throw Error("聊天编号重复，可能混入了不同时间的备份或重复分片。");
      if (key) ids.add(key);
    }
    // Preserve source order on ties, regardless of browser selection order.
    const time = (m) => {
      const t = m.timestamp || m.time;
      return Number(t) || Date.parse(t);
    };
    if (db.messages?.every((m) => Number.isFinite(time(m))))
      db.messages.sort((a, b) => time(a) - time(b));
    // In light mode retain avatar data only, even when image shards came first.
    if (!scan && light && imageFiles.size) {
      const refs = new Set([...db.characters, ...(db.users || [])].map((row) => {
        const ref = row.imageRef || row.avatarRef || row.avatar;
        return id(ref?.id ?? ref?.ref ?? ref?.imageRef ?? ref);
      }).filter((v) => v && !/^(data:|https?:)/i.test(v)));
      db.imageStore = [];
      for (const i of imageFiles) {
        if (!refs.size) break;
        const entries = unpack(await read(files[i], i), files[i]);
        for (const [key, rows] of entries) if (key === "imageStore")
          for (const row of rows) if (refs.delete(id(row?.id))) db.imageStore.push(row);
      }
    }
    ctx.diagnostic = summary();
    ctx.notes.push("共 " + files.length + " 个 JSON，识别 " + used + " 个，未识别 " + (files.length - used) +
      " 个。请核对角色和聊天数量，未识别的文件不会迁移。");
    if (!db.messages?.length) ctx.notes.push("未识别到聊天记录。若原本有聊天，请暂停导入。");
    return db;
  } catch (error) {
    error.diagnostic = summary();
    throw error;
  }
}
