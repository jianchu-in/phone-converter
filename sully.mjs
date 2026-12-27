import { historyKey, memoryPair } from "./float-history.mjs?v=21";
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
// SullyOS is unrelated to the older 糯叽机 gzip format. Read only known tables.
// All IDs are joined by source keys, never by a display name.
const list = (x) => (Array.isArray(x) ? x : []);
const str = (x) => (typeof x === "string" || typeof x === "number" ? String(x) : "");
const role = (m) => (["user", "assistant", "system"].includes(m.role) ? m.role : "system");
const time = (value) => {
  const n = typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(n) && Math.abs(n) < 8.64e15 ? n : Date.now();
};
const iso = (t) => new Date(time(t)).toISOString();
const keys = (s) =>
  Array.isArray(s)
    ? s.map(str)
    : str(s)
        .split(/[,，]/)
        .map((k) => k.trim())
        .filter(Boolean);
const unique = (values) => [...new Set(values.filter(Boolean))];
function index(rows, label) {
  const map = new Map();
  for (const row of rows) {
    const id = str(row?.id);
    if (!id || map.has(id)) throw Error(label + "编号缺失或重复，请检查原备份");
    map.set(id, row);
  }
  return map;
}
function parse(text, name) {
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw Error(name + " 无法解析，请重新导出备份");
  }
}
async function read(zip, name) {
  const f = zip.file(name);
  if (!f) throw Error("备份不完整，缺少 " + name);
  return parse(await f.async("string"), name);
}

const floatTables = {
  AiPhoneChatDB: ["contacts", "sessions", "messages"],
  AiPhoneSettingsDB: ["worldBooks"],
  ai_phone_memory_db_v1: ["memories"],
  AiPhoneStoryDB: ["sessions", "messages"],
  AiPhoneMomentsDB: ["posts", "comments"],
};
const kvKeys = [
  "ai_phone_characters_v1",
  "ai_phone_user_identities_v1",
  "ai_phone_bindings_v1",
  "ai_phone_api_configs_v1",
  "ai_phone_voice_configs_v1",
  "ai_phone_image_generation_settings_v1",
];
async function readFloat(ctx) {
  const { zip, progress } = ctx;
  if (!zip?.file("manifest.json")) throw Error("请选择 Float 常规或合并 ZIP，不能单独转换媒体包");
  const manifest = await read(zip, "manifest.json");
  if (
    manifest.format !== "ai-phone-backup" ||
    ![1, 2].includes(+manifest.version) ||
    !Array.isArray(manifest.modules)
  )
    throw Error("不是支持的 Float 备份，请检查转换方向");
  const files = Object.keys(zip.files)
    .filter((path) => /^modules\/(characters|settings|chat|memory|creative|social)\/[^/]+\.json$/.test(path))
    .sort();
  for (const mod of manifest.modules)
    if (
      ["characters", "settings", "chat", "memory", "creative", "social"].includes(mod.id) &&
      mod.records &&
      !files.some((f) => f.startsWith("modules/" + mod.id + "/"))
    )
      throw Error("缺少 Float 模块 " + mod.id);
  const kv = new Map(),
    tables = new Map(),
    counts = new Map();
  for (const [i, path] of files.entries()) {
    progress(9 + Math.floor((i * 25) / files.length), "读取 Float " + path);
    const payload = await read(zip, path);
    if (payload.moduleId !== path.split("/")[1] || !Array.isArray(payload.sources))
      throw Error("Float 模块损坏 " + path);
    for (const source of payload.sources) {
      const records =
        source.type === "indexeddb"
          ? source.stores.reduce((n, t) => n + t.records.length, 0)
          : source.records.length;
      counts.set(payload.moduleId, (counts.get(payload.moduleId) || 0) + records);
      if (source.dbName === "AiPhoneMediaCacheDB") {
        for (const store of source.stores)
          for (const { value } of store.records)
            if (value?.mediaCategory === "image")
              ctx.cachedMedia.set("media-store://" + value.id, value.blob);
      }
      if (source.type === "kv") {
        for (const { key, value } of source.records)
          if (
            kvKeys.includes(key) ||
            key.startsWith("ai_phone_chat_offline_turns:") ||
            ((ctx.action === "scan" || ctx.to === "sully") && historyKey(key))
          )
            kv.set(key, typeof value === "string" ? parse(value, key) : value);
      } else if (source.type === "indexeddb" && Object.hasOwn(floatTables, source.dbName)) {
        if (source.error) throw Error(source.dbName + " 在导出时读取失败，请重新备份");
        for (const store of source.stores) {
          if (!floatTables[source.dbName].includes(store.name)) continue;
          const key = source.dbName + "." + store.name;
          if (!tables.has(key)) tables.set(key, []);
          for (const record of store.records) {
            if (!record?.value || typeof record.value !== "object") throw Error("无效记录 " + key);
            tables.get(key).push(record.value);
          }
        }
      }
    }
  }
  for (const mod of manifest.modules) {
    if (counts.has(mod.id) && Number.isSafeInteger(mod.records) && counts.get(mod.id) !== mod.records)
      throw Error(mod.id + " 记录数量与清单不符，可能缺少分片");
  }
  if (zip.file("image-manifest.json")) {
    for (const image of list((await read(zip, "image-manifest.json")).images))
      for (const b of list(image.bindings))
        if (["chat", "social"].includes(b.module) && b.target?.type === "idb")
          ctx.images.set([b.target.db, b.target.store, b.target.key].join("/"), image);
  }
  const characters = list(kv.get(kvKeys[0]));
  if (!characters.length) throw Error("没有角色卡，请在 Float 常规备份中勾选角色，再一并导出聊天等模块");
  return {
    characters,
    users: list(kv.get(kvKeys[1])),
    apis: list(kv.get(kvKeys[3])),
    voices: list(kv.get(kvKeys[4])),
    imageSettings: kv.get(kvKeys[5]),
    historyKV: kv,
    hasMemory: counts.has("memory"),
    offline: [...kv].filter(([k]) => k.startsWith("ai_phone_chat_offline_turns:")),
    bindings: kv.get(kvKeys[2]) || {},
    contacts: tables.get("AiPhoneChatDB.contacts") || [],
    sessions: tables.get("AiPhoneChatDB.sessions") || [],
    messages: tables.get("AiPhoneChatDB.messages") || [],
    memories: tables.get("ai_phone_memory_db_v1.memories") || [],
    books: tables.get("AiPhoneSettingsDB.worldBooks") || [],
    stories: tables.get("AiPhoneStoryDB.sessions") || [],
    lines: tables.get("AiPhoneStoryDB.messages") || [],
    posts: tables.get("AiPhoneMomentsDB.posts") || [],
    comments: tables.get("AiPhoneMomentsDB.comments") || [],
  };
}

const spaceTables = {
  characters: "characters",
  user_profile: "userProfile",
  api_presets: "apiPresets",
  groups: "groups",
  messages: "messages",
  worldbooks: "worldbooks",
  story_theaters: "storyTheaters",
  memory_nodes: "memoryNodes",
  assets: "assets",
};
function checkMode(data) {
  if (
    data?.mode === "media_only" ||
    data?.collaborationBackupMode === "media_only" ||
    (data?.mediaAssets && !data.characters)
  )
    throw Error("仅媒体备份没有完整角色和聊天，请选择整合或文字备份");
  if (data?.canaryOnly) throw Error("此测试版备份含不兼容数据，暂不转换");
}
async function readSully(ctx, file, space) {
  const { zip, progress } = ctx;
  let data;
  const addRows = (field, rows) => {
    if (!Array.isArray(rows)) throw Error(field + " 数据分片损坏");
    if (field === "userProfile") {
      data.userProfile = rows[0];
      return;
    }
    if (field === "assets") {
      const feed = rows.find((a) => a.id === "friend_feed_v1");
      if (feed) data.friendFeed = typeof feed.data === "string" ? parse(feed.data, "好友圈") : feed.data;
      return;
    }
    data[field] ??= [];
    for (const row of rows) data[field].push(row);
  };
  if (!zip) data = parse(await file.text(), "糯米机 JSON");
  else if (zip.file("user-spaces.json")) {
    const meta = await read(zip, "user-spaces.json");
    checkMode(meta);
    if (meta.format !== "sully-user-spaces" || ![1, 2].includes(meta.version) || !list(meta.spaces).length)
      throw Error("无效的糯米机空间备份");
    if (space == null && meta.spaces.length > 1)
      return { names: meta.spaces.map((s, i) => str(s.name) || "空间 " + (i + 1)) };
    const target = meta.spaces[space ?? 0];
    if (!target?.stores) throw Error("找不到选择的用户空间");
    data = {};
    for (const blob of list(meta.blobs)) ctx.blobs.set(blob.id, blob);
    for (const [table, field] of Object.entries(spaceTables)) {
      for (const path of target.stores[table] ?? []) {
        if (!path.startsWith("spaces/" + target.id + "/" + table + ".")) throw Error("用户空间分片不匹配");
        addRows(field, await read(zip, path));
      }
    }
  } else if (zip.file("manifest.json")) {
    const meta = await read(zip, "manifest.json");
    if (![2, 3].includes(meta.formatVersion) || !meta.stores)
      throw Error("不是糯米机 SullyOS 备份，请检查转换方向");
    checkMode(meta);
    data = await read(zip, "metadata.json");
    if (zip.file("blobs/index.json"))
      for (const b of await read(zip, "blobs/index.json")) ctx.blobs.set(b.id, b);
    for (const field of Object.values(spaceTables)) {
      const spec = meta.stores[field];
      if (!spec) continue;
      if (
        ![spec.parts, spec.count].every((n) => Number.isSafeInteger(n) && n >= 0) ||
        spec.parts > Object.keys(zip.files).length
      )
        throw Error("分片清单损坏 " + field);
      let count = 0;
      for (let i = 0; i < spec.parts; i++) {
        progress(20, "读取 " + field + " " + (i + 1) + "/" + spec.parts);
        const rows = await read(zip, "stores/" + field + "." + String(i).padStart(3, "0") + ".json");
        addRows(field, rows);
        count += rows.length;
      }
      if (count !== spec.count) throw Error(field + " 记录数量与清单不符");
    }
  } else data = await read(zip, "data.json");
  checkMode(data);
  if (
    !list(data?.characters).length ||
    !data.characters.every((c) => c?.name && ("systemPrompt" in c || "memories" in c || "description" in c))
  )
    throw Error("未找到糯米机角色卡，请选择 SullyOS 整合或文字备份");
  if (Array.isArray(data.assets)) addRows("assets", data.assets);
  for (const key of ["messages", "groups", "storyTheaters", "memoryNodes", "worldbooks"])
    if (data[key] != null && !Array.isArray(data[key])) throw Error(key + " 数据损坏");
  return data;
}

// Only copy embedded images and links. No fetching remote content, no arbitrary ZIP paths.
async function picture(ctx, value, binding) {
  const { zip, out, images, blobs, stats } = ctx;
  let path, mime, size, ref;
  const fallback = images.get(binding);
  if (fallback) value = null;
  else if (ctx.cachedMedia.has(value)) value = ctx.cachedMedia.get(value);
  if (value?.__aiPhoneMediaRef || fallback) {
    ref = value?.__aiPhoneMediaRef ? value.ref : fallback.hash;
    mime = value?.mimeType || fallback?.mimeType;
    path = "media/" + ref + ".bin";
  } else if (value?.__spaceDataURL) {
    path = value.__spaceDataURL;
    mime = value.type;
  } else if (str(value).startsWith("blobref:")) {
    const id = value.slice(8),
      item = blobs.get(id);
    path = item?.path || "blobs/" + id;
    mime = item?.type;
    size = item?.size;
  } else if (str(value).startsWith("assets/")) {
    path = value;
    mime = "image/" + path.split(".").pop().toLowerCase().replace(/^jpg$/, "jpeg");
  } else if (value?.__aiPhoneBlob) value = value.dataUrl;
  if (!value && !path) return "";
  const fail = () => {
    stats.missing++;
    return "";
  };
  if (!path && /^https?:\/\//i.test(str(value))) return value;
  if (path) {
    if (!/^(media|assets|blobs|shared)\/[\w.-]+$/.test(path) || !zip?.file(path)) return fail();
    if (ctx.cache.has(path)) return ctx.cache.get(path);
    const bytes = await zip.file(path).async("uint8array");
    if (!bytes.length || (size != null && bytes.length !== size)) return fail();
    if (ref && /^[a-f\d]{64}$/i.test(ref)) {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      if (hex(digest) !== ref.toLowerCase()) return fail();
    }
    if (!mime) mime = bytes[0] === 137 ? "image/png" : bytes[0] === 82 ? "image/webp" : "image/jpeg";
    if (!/^image\/(png|jpe?g|gif|webp|avif)$/i.test(mime)) return fail();
    if (ctx.unpack) {
      let b64 = "";
      for (let i = 0; i < bytes.length; i += 24576)
        b64 += btoa(String.fromCharCode(...bytes.subarray(i, i + 24576)));
      const url = "data:" + mime + ";base64," + b64;
      ctx.cache.set(path, url);
      return url;
    }
    if (ctx.toSully) {
      const name = "assets/asset_" + ctx.now + "_" + stats.images++ + "." + mime.split("/")[1];
      out.file(name, bytes, { compression: "STORE" });
      ctx.cache.set(path, name);
      return name;
    }
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const id = hex(hash);
    out.file("media/" + id + ".bin", bytes, { compression: "STORE" });
    const result = { __aiPhoneMediaRef: true, mimeType: mime, ref: id, encoding: "dataurl" };
    stats.images++;
    ctx.cache.set(path, result);
    return result;
  }
  if (!/^data:image\/(png|jpe?g|gif|webp|avif);base64,/i.test(str(value))) return fail();
  if (ctx.unpack) return value;
  if (ctx.cache.has(value) && !binding?.startsWith("AiPhoneMomentsDB/")) return ctx.cache.get(value);
  if (!ctx.toSully) {
    stats.images++;
    return ctx.portable(value, out, ctx.cache);
  }
  if (binding?.startsWith("AiPhoneMomentsDB/")) {
    const token = await feedPicture(ctx, value);
    if (!token) return fail();
    return token;
  }
  const name = "assets/asset_" + ctx.now + "_" + stats.images++ + "." + value.split(/[;/]/)[1];
  out.file(name, value.slice(value.indexOf(",") + 1), { base64: true, compression: "STORE" });
  ctx.cache.set(value, name);
  return name;
}

async function feedPicture(ctx, value) {
  const image = ctx.decode(value);
  if (!image?.bytes.length) return "";
  const id = "float_" + hex(new Uint8Array(await crypto.subtle.digest("SHA-256", image.bytes)));
  if (!ctx.feed.has(id)) {
    ctx.out.file("blobs/" + id, image.bytes, { compression: "STORE" });
    ctx.feed.set(id, { id, type: image.mimeType, size: image.bytes.length });
    ctx.stats.images++;
  }
  return "blobref:" + id;
}
function writeSully(ctx, data) {
  if (ctx.feed.size) ctx.out.file("blobs/index.json", JSON.stringify([...ctx.feed.values()]));
  const meta = {
    version: 3,
    timestamp: ctx.now,
    collaborationBackupMode: "full",
    apiKeysStripped: ctx.options.keyMode !== "full",
  };
  const stores = {};
  for (const [field, rows] of Object.entries(data)) {
    if (!Array.isArray(rows) || field === "apiPresets") {
      meta[field] = rows;
      continue;
    }
    if (!rows.length) continue;
    let parts = 0,
      page = [],
      length = 0;
    function flush() {
      const name = "stores/" + field + "." + String(parts++).padStart(3, "0") + ".json";
      ctx.out.file(name, "[" + page.join(",") + "]");
      page = [];
      length = 0;
    }
    for (const row of rows) {
      const json = JSON.stringify(row);
      if (page.length && (length + json.length > 1024 * 1024 || page.length >= 2048)) flush();
      page.push(json);
      length += json.length;
    }
    if (page.length) flush();
    stores[field] = { parts, count: rows.length };
  }
  ctx.out.file("metadata.json", JSON.stringify(meta));
  ctx.out.file(
    "manifest.json",
    JSON.stringify({
      formatVersion: 3,
      mode: "full",
      createdAt: ctx.now,
      stores,
      assetCount: ctx.stats.images,
    }),
  );
}

function byParent(rows, key) {
  const result = new Map();
  for (const row of rows) {
    const id = str(row[key]);
    if (!result.has(id)) result.set(id, []);
    result.get(id).push(row);
  }
  return result;
}
const bio = (u) => unique([str(u?.bio), str(u?.customSettings)]).join("\n");

async function toSully(ctx, f) {
  const { stats, now } = ctx;
  const ids = index(f.characters, "角色"),
    contacts = index(f.contacts, "联系人");
  const user = f.users.find((u) => u.id === f.bindings.globalDefaults?.userIdentityId) || f.users[0];
  const userProfile = user && {
    name: str(user.name) || "我",
    bio: bio(user),
    avatar: await picture(ctx, user.avatarUrl),
  };
  const bindings = new Map(
    list(f.bindings.characterBindings).map((b) => [str(b.characterId), b.defaults || {}]),
  );
  const worldbooks = [],
    bookMap = new Map();
  for (const book of f.books) {
    const entries = list(book.entries).map((e, i) => ({
      id: "wb_" + worldbooks.length + "_" + i,
      category: str(book.name) || "迁入世界书",
      title: str(e.comment) || str(book.name) || "词条",
      content: str(e.content),
      key: keys(e.key ?? e.keys),
      constant: !!e.constant,
      disable: !!e.disable,
      order: e.insertion_order,
      depth: e.depth,
      probability: e.probability,
      useProbability: !!e.useProbability,
      createdAt: time(book.createdAt),
      updatedAt: time(book.updatedAt),
    }));
    bookMap.set(str(book.id), entries);
    for (const entry of entries) worldbooks.push(entry);
  }
  const characters = [];
  for (const c of f.characters) {
    const id = str(c.id),
      defaults = bindings.get(id) || {};
    const personal = f.users.find((u) => u.id === defaults.userIdentityId);
    const mountedWorldbooks = unique([
      ...list(f.bindings.globalDefaults?.worldBookIds),
      ...list(defaults.worldBookIds),
    ]).flatMap((key) => bookMap.get(str(key)) || []);
    characters.push({
      id,
      name: str(c.name) || "未命名",
      avatar: await picture(ctx, c.avatar),
      description: str(c.briefPersona),
      systemPrompt: str(c.persona) || str(c.description),
      memories: [],
      mountedWorldbooks,
      ...(personal && personal !== user
        ? { userPersona: { name: str(personal.name), supplement: bio(personal) } }
        : {}),
    });
  }
  if (f.users.length > 1) ctx.notes.push("多个 Float 身份取默认档案，角色单独绑定的人设转为补充设定。");
  const actors = index(characters, "角色");
  const nodes = [],
    nodeIds = new Set();
  let storyCount = 0,
    offlineCount = 0;
  for (const m of f.memories) {
    const c = actors.get(str(m.characterId));
    if (!c || !str(m.content)) {
      stats.skipped++;
      continue;
    }
    if (ctx.from === "float") {
      const { fragment, node } = memoryPair(m, now);
      if (nodeIds.has(node.id)) throw Error("同一角色的记忆编号重复，请检查备份分片");
      nodeIds.add(node.id);
      if (ctx.options.memoryMode !== "traditional") {
        fragment.palaceMemoryId = node.id;
        nodes.push(node);
      }
      c.memories.push(fragment);
      if (m.kind === "story") storyCount++;
      if (m.kind === "offline") offlineCount++;
      stats.memory++;
      continue;
    }
    c.memories.push({
      id: (m.type === "core" ? "float_core_" : "float_memory_") + str(m.id),
      date: iso(m.createdAt),
      summary: str(m.content),
    });
    stats.memory++;
  }
  const chats = index(f.sessions, "聊天会话"),
    groups = [],
    stories = [],
    messages = [];
  const privateIds = new Map(),
    groupIds = new Set();
  for (const [id, s] of chats) {
    if (s.isGroup) {
      const members = unique(
        list(s.participantIds)
          .map(str)
          .filter((k) => ids.has(k)),
      );
      if (!members.length) {
        stats.skipped++;
        continue;
      }
      groups.push({ id, name: str(s.groupName) || "群聊", members, createdAt: time(s.updatedAt) });
      groupIds.add(id);
    } else {
      const who = str(contacts.get(str(s.contactId))?.characterId ?? s.characterId ?? s.contactId);
      if (ids.has(who)) privateIds.set(id, who);
    }
  }
  if (new Set(privateIds.values()).size !== privateIds.size)
    ctx.notes.push("同一角色的多个私聊会话按时间合并。");
  ctx.progress(42, "整理私聊、群聊与图片…");
  for (const m of f.messages) {
    const key = str(m.sessionId),
      groupId = groupIds.has(key) ? key : undefined;
    if (!groupId && !privateIds.has(key)) {
      stats.skipped++;
      continue;
    }
    const charId = groupId
      ? role(m) === "user"
        ? "user"
        : str(m.senderCharacterId) || "system"
      : privateIds.get(key);
    let content = str(m.content) || str(m.rawContent),
      type = role(m) === "system" ? "system" : "text";
    if (["image", "sticker"].includes(m.mediaType)) {
      const image = await picture(
        ctx,
        m.mediaUrl || m.mediaData?.stickerUrl || m.imageBackupRefs?.mediaUrl,
        "AiPhoneChatDB/messages/" + m.id,
      );
      if (!image && !m.mediaUrl && !m.mediaData?.stickerUrl && !m.imageBackupRefs?.mediaUrl) stats.missing++;
      if (image) {
        messages.push({
          charId,
          groupId,
          role: role(m),
          type: "image",
          content: image,
          timestamp: time(m.createdAt),
          order: m.order,
          ...(content ? { metadata: { description: content } } : {}),
        });
        continue;
      } else {
        content = content || "[图片未随备份迁入]";
        stats.plain++;
      }
    } else if (m.mediaType) {
      content = content || str(m.mediaData?.transcript) || "[" + str(m.mediaType) + "]";
      stats.plain++;
    }
    if (groupId && charId === "system" && m.senderName) content = str(m.senderName) + "：" + content;
    messages.push({
      charId,
      groupId,
      role: role(m),
      type,
      content,
      timestamp: time(m.createdAt),
      order: m.order,
    });
  }
  const storyIds = new Set();
  for (const s of f.stories) {
    const id = str(s.id),
      characterIds = unique([str(s.characterId), ...list(s.participantIds).map(str)]).filter((k) =>
        ids.has(k),
      );
    if (!characterIds.length || !id) {
      stats.skipped++;
      continue;
    }
    if (storyIds.has(id)) throw Error("剧情编号重复");
    storyIds.add(id);
    stories.push({
      id,
      title: str(s.title) || str(s.branchName) || "迁入剧情",
      premise: "",
      characterIds,
      writesToCharacterMemory: false,
      carryCharacterMemory: false,
      characterMemoryDates: {},
      characterContextLimits: {},
      archiveAfter: 100,
      archiveStrategy: "summary",
      archives: [],
      selectedWorldbookIds: [],
      createdAt: time(s.createdAt || s.updatedAt),
      updatedAt: time(s.updatedAt),
    });
  }
  for (const m of f.lines) {
    const id = str(m.sessionId);
    if (!storyIds.has(id)) {
      stats.skipped++;
      continue;
    }
    messages.push({
      charId: "story-theater:" + id,
      type: "text",
      role: role(m),
      content: str(m.rawContent) || str(m.content),
      timestamp: time(m.createdAt),
      metadata: { source: "story_theater", theaterId: id },
    });
    stats.lines++;
  }
  for (const message of f.dateMessages || []) messages.push(message);
  if (ctx.from === "float") {
    ctx.notes.push(
      `神经链接写入 ${stats.memory} 条（长期及核心 ${stats.memory - storyCount - offlineCount} · 剧情摘要 ${storyCount} · 线下摘要 ${offlineCount}）。记忆宫殿另存 ${nodes.length} 条文字。`,
    );
    ctx.notes.push(
      `见面 → 剧情 ${stats.lines} 条正文（含独立见面） · 陪伴 → 见面记录 ${f.dateMessages.length} 条。多人按参与角色分别计数。`,
    );
    if (nodes.length)
      ctx.notes.push(
        "未代开记忆宫殿。请在糯米机启用对应角色后查看；重建向量可能产生接口费用。整包已含宫殿文字，请勿再补录相同内容。",
      );
  }
  messages.sort((a, b) => a.timestamp - b.timestamp || (a.order ?? 0) - (b.order ?? 0));
  messages.forEach((m, i) => {
    m.id = i + 1;
    delete m.order;
  });
  const data = { userProfile, characters, groups, worldbooks, messages, storyTheaters: stories };
  if (nodes.length) data.memoryNodes = nodes;
  if (f.posts.length) {
    const comments = byParent(f.comments, "postId"),
      posts = [],
      memberIds = [...ids.keys()];
    const item = (p) => {
      const authorId = p.authorType === "user" ? "user" : str(p.authorId) || "npc";
      return {
        id: str(p.id),
        authorId,
        authorName:
          str(p.authorName) ||
          (authorId === "user" ? userProfile?.name : actors.get(authorId)?.name) ||
          "用户",
        text: str(p.content),
        createdAt: time(p.createdAt),
      };
    };
    for (const p of f.posts) {
      const text = [str(p.content), str(p.photoDescription)].filter(Boolean).join("\n");
      const image = await picture(
        ctx,
        p.photoUrl || p.imageBackupRefs?.photoUrl,
        "AiPhoneMomentsDB/posts/" + p.id,
      );
      const images = image.startsWith("blobref:") ? [{ url: image, thumbnail: image }] : [];
      const replies = comments.get(str(p.id)) || [];
      const local = replies.map(item);
      const byId = new Map(local.map((c) => [c.id, c]));
      replies.forEach((c, i) => {
        const parent = byId.get(str(c.replyToCommentId));
        if (parent && parent !== local[i]) {
          const { id, authorId, authorName, text } = parent;
          local[i].localReply = {
            id,
            authorId,
            authorName,
            text: text.length > 1200 ? text.slice(0, 1200) + "…" : text,
          };
        }
      });
      posts.push({
        ...item(p),
        text: images.length ? text : [text, image].filter(Boolean).join("\n") || "[动态]",
        images,
        circleId: "float",
        audienceIds: Array.isArray(p.visibility) ? p.visibility.map(str) : memberIds,
        comments: local,
        floatArchive: { likes: list(p.likes), location: str(p.location) },
      });
    }
    data.friendFeed = {
      version: 1,
      setupSeen: true,
      circles: [{ id: "float", name: "Float 朋友圈", description: "", memberIds, createdAt: now }],
      posts,
    };
  }
  Object.assign(stats, {
    characters: characters.length,
    groups: groups.length,
    books: worldbooks.length,
    messages: messages.length - stats.lines - (f.dateMessages?.length || 0),
    stories: stories.length,
    posts: f.posts.length,
  });
  if (f.apis?.length) {
    const preset = (a) => ({
      id: a.id,
      name: a.name || a.defaultModel || "迁入方案",
      config: {
        baseUrl: a.baseUrl || "",
        apiKey: a.apiKey || "",
        model: a.defaultModel || "",
        apiType: /anthropic/i.test(a.provider) ? "anthropic" : "openai",
        stream: a.streamingMode ?? true,
        temperature: a.temperature ?? 1,
      },
    });
    data.apiPresets = f.apis.map(preset);
    data.apiConfig = (
      data.apiPresets.find((a) => a.id === f.bindings.globalDefaults?.apiConfigId) || data.apiPresets[0]
    ).config;
    for (const c of characters) {
      const pick = data.apiPresets.find((a) => a.id === bindings.get(c.id)?.apiConfigId);
      if (pick) c.dialogueApi = { ...pick.config, presetId: pick.id };
    }
  }
  const receipt = f.posts
    .filter((p) => p.location || list(p.likes).length)
    .map((p) =>
      [
        iso(p.createdAt) + " · " + str(p.content).slice(0, 80),
        p.location && "地点 " + p.location,
        ...list(p.likes).map(
          (l) =>
            "点赞 " +
            (l.authorName || actors.get(str(l.authorId))?.name || l.authorId) +
            " " +
            iso(l.createdAt),
        ),
      ]
        .filter(Boolean)
        .join("\n"),
    );
  if (receipt.length) {
    ctx.out.file("Float朋友圈记录.txt", receipt.join("\n\n"));
    ctx.notes.push("哔哔不显示原生点赞、地点。原记录另存于 ZIP 内的 Float朋友圈记录.txt。");
  }
  writeSully(ctx, data);
}

function writeFloat(ctx, data) {
  const { kv, db, store, module: mod, out } = ctx;
  const table = (name, items, ...indexes) =>
    store(
      name,
      "id",
      indexes.map((spec) => {
        const [name, keyPath] = Array.isArray(spec) ? spec : [spec, spec];
        return { name, keyPath, multiEntry: false, unique: false };
      }),
      items,
    );
  const migrated = (key) => ({ type: "localStorage", records: [{ key, value: "1" }] });
  const modules = [mod("characters", [kv([["ai_phone_characters_v1", data.characters]])])];
  const settings = [];
  if (data.books.length)
    settings.push(
      db("AiPhoneSettingsDB", [table("presets", []), table("worldBooks", data.books), table("regexes", [])]),
      migrated("ai_phone_settings_idb_migrated_v1"),
    );
  const pairs = [];
  if (data.apis?.length) pairs.push(["ai_phone_api_configs_v1", data.apis]);
  if (data.users.length) pairs.push(["ai_phone_user_identities_v1", data.users]);
  if (data.users.length || data.bindings.characterBindings.length)
    pairs.push(["ai_phone_bindings_v1", data.bindings]);
  if (pairs.length) settings.push(kv(pairs));
  if (settings.length) modules.push(mod("settings", settings));
  modules.push(
    mod("chat", [
      db("AiPhoneChatDB", [
        table("messages", data.messages, "sessionId", "createdAt"),
        table("sessions", data.sessions, "contactId"),
        table("contacts", data.contacts, "characterId"),
      ]),
      ...(data.offline?.length ? [kv(data.offline)] : []),
      migrated("ai_phone_idb_migrated_v1"),
    ]),
  );

  if (data.memories.length)
    modules.push(
      mod("memory", [
        db("ai_phone_memory_db_v1", [
          table(
            "memories",
            data.memories,
            ["by_character", "characterId"],
            ["by_character_type", ["characterId", "type"]],
            ["by_character_created", ["characterId", "createdAt"]],
          ),
        ]),
      ]),
    );
  if (data.stories.length)
    modules.push(
      mod("creative", [
        db("AiPhoneStoryDB", [
          table("sessions", data.stories, "characterId", "updatedAt"),
          table("messages", data.lines, "sessionId", "createdAt"),
        ]),
        ...(data.storyGroups.length ? [kv([["ai_phone_story_groups_v1", data.storyGroups]])] : []),
      ]),
    );
  if (data.posts.length || data.forum)
    modules.push(
      mod("social", [
        ...(data.forum ? [kv([["ai_phone_xiaohongshu_state_v1", data.forum]])] : []),
        db("AiPhoneMomentsDB", [
          table("posts", data.posts, "authorId", "createdAt"),
          table("comments", data.comments, "postId", "createdAt"),
        ]),
      ]),
    );
  const manifest = {
    format: "ai-phone-backup",
    version: 2,
    createdAt: iso(ctx.now),
    origin: "phone-converter",
    modules: [],
    totalRecords: 0,
    totalBytes: 0,
  };
  const labels = {
    characters: "角色",
    settings: "设置",
    chat: "聊天",
    memory: "记忆",
    creative: "剧情",
    social: "朋友圈",
  };
  for (const { moduleId: id, sources } of modules) {
    let records = 0,
      bytes = 0,
      part = 0;
    function put(source) {
      const json = JSON.stringify({ moduleId: id, sources: [source] });
      out.file("modules/" + id + "/" + String(part++).padStart(3, "0") + ".json", json);
      bytes += new Blob([json]).size;
    }
    for (const source of sources) {
      if (source.type !== "indexeddb") {
        records += source.records.length;
        put(source);
        continue;
      }
      // Keep the full schema on each page so a fresh DB gets all stores and indexes.
      const pages = Math.max(1, ...source.stores.map((s) => Math.ceil(s.records.length / 2048)));
      for (const s of source.stores) records += s.records.length;
      for (let i = 0; i < pages; i++)
        put(
          db(
            source.dbName,
            source.stores.map((s) => ({ ...s, records: s.records.slice(2048 * i, 2048 * (i + 1)) })),
          ),
        );
    }
    manifest.modules.push({ id, label: labels[id], records, bytes });
    manifest.totalRecords += records;
    manifest.totalBytes += bytes;
  }
  out.file("manifest.json", JSON.stringify(manifest));
}

async function toFloat(ctx, s) {
  const { now, stats } = ctx,
    actors = index(s.characters, "角色");
  const characters = [],
    users = [],
    memories = [],
    books = [],
    contacts = [],
    sessions = [],
    messages = [],
    stories = [],
    lines = [],
    storyGroups = [],
    posts = [],
    comments = [];
  const bindings = { globalDefaults: {}, appDefaults: {}, characterBindings: [] };
  const uid = "sully_user";
  if (s.userProfile) {
    const u = s.userProfile;
    users.push({
      id: uid,
      name: str(u.name) || "我",
      avatarUrl: await picture(ctx, u.avatar),
      bio: str(u.bio),
      customSettings: "",
      gender: "",
      age: "",
      occupation: "",
    });
    bindings.globalDefaults.userIdentityId = uid;
  }
  // Split by mounting set as well as category. Binding a partial book must not
  // expose the rest of that book to unrelated characters.
  const entries = new Map(),
    mounts = new Map(),
    grouped = new Map();
  for (const e of list(s.worldbooks)) if (e?.id) entries.set(str(e.id), e);
  for (const [id, c] of actors)
    for (const e of list(c.mountedWorldbooks)) {
      if (!e?.id) continue;
      const key = str(e.id);
      if (!entries.has(key)) entries.set(key, e);
      if (!mounts.has(key)) mounts.set(key, new Set());
      mounts.get(key).add(id);
    }
  const bookIds = new Map();
  for (const [key, e] of entries) {
    const name = str(e.category) || "糯米机世界书";
    const group = JSON.stringify([name, [...(mounts.get(key) || [])]]);
    if (!grouped.has(group)) {
      const book = {
        id: "sully_book_" + books.length,
        name,
        description: "",
        createdAt: time(e.createdAt),
        updatedAt: time(e.updatedAt),
        entries: [],
      };
      grouped.set(group, book);
      books.push(book);
    }
    const book = grouped.get(group);
    bookIds.set(key, book.id);
    book.entries.push({
      uid: key,
      comment: str(e.title),
      content: str(e.content),
      key: keys(e.key).join(","),
      constant: e.constant !== false,
      use_regex: false,
      disable: !!(e.disable || e.bookDisabled),
      position: e.position ?? "before_char",
      depth: e.depth,
      insertion_order: e.order ?? book.entries.length,
      probability: e.probability ?? 100,
      useProbability: !!e.useProbability,
    });
  }
  const privateChats = new Map(),
    groupChats = new Map(),
    theaters = new Map(),
    branchCounts = new Map();
  const chat = (id, contactId, extra) => ({
    id,
    contactId,
    unreadCount: 0,
    isPinned: false,
    updatedAt: iso(now),
    ...extra,
  });
  const linkedNodes = new Set();
  function remember(id, content, created, core = false) {
    if (!actors.has(id) || !str(content).trim()) {
      stats.skipped++;
      return;
    }
    const createdAt = iso(created);
    memories.push({
      id: "sully_mem_" + id + "_" + memories.length,
      characterId: id,
      sourceApp: "chat",
      type: core ? "core" : "long_term",
      content: str(content),
      importance: core ? 0.9 : 0.7,
      createdAt,
      updatedAt: createdAt,
    });
  }
  for (const [id, c] of actors) {
    const name = str(c.name);
    characters.push({
      id,
      name,
      avatar: (await picture(ctx, c.avatar)) || null,
      persona: str(c.systemPrompt) || str(c.description),
      briefPersona: str(c.description),
      tags: ["SullyOS"],
      createdAt: iso(c.createdAt),
      updatedAt: iso(now),
    });
    const worldBookIds = unique(list(c.mountedWorldbooks).map((e) => bookIds.get(str(e?.id))));
    const defaults = { worldBookIds };
    const persona = c.userPersona;
    if (persona || s.userProfile?.perCharAvatars?.[id]) {
      defaults.userIdentityId = uid + "_" + id;
      users.push({
        id: defaults.userIdentityId,
        name: str(persona?.name) || users[0]?.name || "我",
        bio: unique([str(s.userProfile?.bio), str(persona?.appearance), str(persona?.supplement)]).join("\n"),
        avatarUrl: await picture(ctx, s.userProfile?.perCharAvatars?.[id] || s.userProfile?.avatar),
        customSettings: "",
        gender: "",
        age: "",
        occupation: "",
      });
    } else if (s.userProfile) defaults.userIdentityId = uid;
    if (worldBookIds.length || defaults.userIdentityId)
      bindings.characterBindings.push({ characterId: id, defaults, appOverrides: {} });
    contacts.push({ id, characterId: id, nickname: name, addedAt: iso(now) });
    const session = chat("sully_chat_" + id, id, { isGroup: false });
    privateChats.set(id, session);
    sessions.push(session);
    for (const m of list(c.memories)) {
      remember(id, m.summary, m.date, str(m.id).startsWith("float_core_"));
      if (m.palaceMemoryId && m.summary) linkedNodes.add(id + "/" + m.palaceMemoryId);
    }
    for (const [month, summary] of Object.entries(c.refinedMemories || {}))
      if (str(summary)) remember(id, summary, month);
  }
  for (const node of list(s.memoryNodes)) {
    if (node.archived || linkedNodes.has(node.charId + "/" + node.id)) continue;
    remember(str(node.charId), node.content, node.createdAt);
  }
  for (const [id, g] of index(list(s.groups), "群聊")) {
    const participantIds = unique(
      list(g.members)
        .map(str)
        .filter((k) => actors.has(k)),
    );
    const session = chat("sully_group_" + id, "group_" + id, {
      isGroup: true,
      groupName: str(g.name) || "群聊",
      participantIds,
      groupOwnerId: "self",
    });
    groupChats.set(id, session);
    sessions.push(session);
  }
  for (const [id, t] of index(list(s.storyTheaters), "剧情")) {
    const members = unique(
      list(t.characterIds)
        .map(str)
        .filter((k) => actors.has(k)),
    );
    if (!members.length) {
      stats.skipped++;
      continue;
    }
    const owner = JSON.stringify(members),
      n = branchCounts.get(owner) || 0;
    branchCounts.set(owner, n + 1);
    const createdAt = iso(t.createdAt),
      updatedAt = iso(t.updatedAt),
      title = str(t.title) || "迁入剧情";
    let ownerId = members[0];
    if (members.length > 1) {
      let group = storyGroups.find((g) => JSON.stringify(g.characterIds) === owner);
      if (!group) {
        group = {
          id: "sully_cast_" + storyGroups.length,
          name: title,
          characterIds: members,
          createdAt,
          updatedAt,
        };
        storyGroups.push(group);
      }
      ownerId = group.id;
    }
    const session = {
      id: "sully_story_" + id,
      characterId: members[0],
      title,
      participantIds: members,
      ownerId,
      ownerType: members.length > 1 ? "group" : "single",
      branchId: n ? "branch_" + id : "main",
      branchName: title,
      branchOrder: n,
      independentStory: true,
      inheritRecentMemory: false,
      createdAt,
      updatedAt,
    };
    stories.push(session);
    theaters.set("story-theater:" + id, session);
  }
  ctx.progress(46, "整理聊天、群聊发言人与剧情分线…");
  let order = 0;
  for (const m of list(s.messages).sort((a, b) => a.timestamp - b.timestamp || a.id - b.id)) {
    const who = str(m.charId),
      createdAt = iso(m.timestamp),
      id = "sully_msg_" + ++order;
    if (m.metadata?.source === "story_theater_memory") continue;
    const story = !m.groupId && theaters.get(who);
    if (story) {
      const rawContent = str(m.content);
      lines.push({ id, sessionId: story.id, rawContent, role: role(m), createdAt });
      story.lastMessageId = id;
      story.lastMessagePreview = rawContent.slice(0, 80);
      continue;
    }
    const session = m.groupId ? groupChats.get(str(m.groupId)) : privateChats.get(who);
    if (!session) {
      stats.skipped++;
      continue;
    }
    const record = {
      id,
      sessionId: session.id,
      role: role(m),
      status: "read",
      createdAt,
      order,
      content: str(m.content),
    };
    if (session.isGroup && record.role === "assistant") {
      if (actors.has(who)) record.senderCharacterId = who;
      record.senderName = actors.get(who)?.name || str(m.metadata?.senderName) || "群成员";
    }
    if (m.type === "image" || m.type === "emoji") {
      if (!m.content) stats.missing++;
      const img = await picture(ctx, m.content);
      if (img) {
        record.mediaType = "image";
        record.mediaUrl = img;
      }
      record.content = str(m.metadata?.description) || (img ? "[图片]" : "[图片未随备份迁入]");
    } else if (m.type && !["text", "system"].includes(m.type)) {
      record.content ||= str(m.metadata?.transcript) || "[" + str(m.type) + "]";
      stats.plain++;
    }
    messages.push(record);
    session.updatedAt = createdAt;
    session.lastMessageId = id;
    session.lastMessagePreview = record.content.slice(0, 80);
  }
  const author = (a) => ({
    authorId: str(a.authorId),
    authorName: str(a.authorName),
    authorType: a.authorId === "user" ? "user" : actors.has(str(a.authorId)) ? "character" : "npc",
    content: str(a.text),
    createdAt: iso(a.createdAt),
  });
  for (const p of list(s.friendFeed?.posts)) {
    const id = str(p.id);
    posts.push({
      id,
      ...author(p),
      visibility: list(p.audienceIds).map(str),
      likes: list(p.floatArchive?.likes),
      location: str(p.floatArchive?.location),
      photoUrl: (await picture(ctx, p.images?.[0]?.url)) || undefined,
    });
    if (list(p.images).length > 1) stats.skipped += p.images.length - 1;
    for (const c of list(p.comments))
      comments.push({ id: str(c.id), postId: id, ...author(c), replyToCommentId: c.localReply?.id });
  }
  Object.assign(stats, {
    characters: characters.length,
    groups: groupChats.size,
    books: entries.size,
    messages: messages.length,
    memory: memories.length,
    stories: stories.length,
    lines: lines.length,
    posts: posts.length,
  });
  return {
    characters,
    users,
    bindings,
    memories,
    books,
    contacts,
    sessions,
    messages,
    stories,
    lines,
    storyGroups,
    posts,
    comments,
  };
}
export { readFloat, readSully, toFloat, toSully, picture, writeFloat };
