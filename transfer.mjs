import { readFloat, readSully, toFloat, toSully, picture, writeFloat } from "./sully.mjs?v=21";
import { floatHistory, applyHistory, palaceFile } from "./float-history.mjs?v=21";
import {
  arr,
  str,
  apiList,
  links,
  fromLink,
  fromNuo,
  writeLink,
  writeNuo,
  writeEphone,
} from "./formats.mjs?v=20";
export const apps = { float: "Float", sully: "糯米机", nuo: "糯叽机", link: "Link", ephone: "ePhone 系列" };
export const targets = (from) =>
  Object.keys(apps).filter(
    (t) =>
      t !== from && (![from, t].includes("ephone") || [from, t].some((v) => v === "float" || v === "nuo")),
  );
const old = {
  floatToSully: ["float", "sully"],
  sullyToFloat: ["sully", "float"],
  toFloat: ["nuo", "float"],
  toNuojiji: ["float", "nuo"],
  ephoneToFloat: ["ephone", "float"],
};
const count = (f) => ({
  characters: f.characters.length,
  messages: f.messages.length,
  groups: f.sessions.filter((s) => s.isGroup).length,
  lines: f.lines.length,
  memories: f.memories.length,
  posts: f.posts.length,
  books: f.books.length,
  apis: f.apis.length,
});
const labels = {
  characters: "角色",
  messages: "聊天",
  groups: "群聊",
  lines: "剧情正文",
  memories: "记忆",
  posts: "动态",
  books: "世界书",
  apis: "API 方案",
};
const empty = () => ({ images: 0, missing: 0, plain: 0, skipped: 0, lines: 0, memory: 0 });
async function load(ctx, file, space, nuoFiles) {
  const h = nuoFiles ? [] : new Uint8Array(await file.slice(0, 4).arrayBuffer());
  let json;
  if (nuoFiles) ctx.from = "nuo";
  else if (h[0] === 80 && h[1] === 75) {
    ctx.zip = await ctx.Zip.loadAsync(await file.arrayBuffer());
    const z = ctx.zip;
    if (z.file("link-backup.json")) ctx.from = "link";
    else if (z.file("manifest.json")) {
      const meta = JSON.parse(await z.file("manifest.json").async("string"));
      if (meta.format === "ai-phone-backup") ctx.from = "float";
      else if (meta.formatVersion && meta.stores) ctx.from = "sully";
    } else if (z.file("data.json") || z.file("user-spaces.json")) ctx.from = "sully";
  } else if (h[0] === 31 && h[1] === 139) {
    ctx.from = "nuo";
  } else {
    json = JSON.parse(await file.text());
    if (json?.data?.structuredDB || json?.structuredDB) ctx.from = "nuo";
    else if (json?.snapshot && json.app === "LINK") ctx.from = "link";
    else if (Array.isArray(json?.characters)) ctx.from = "sully";
    else if (
      ["chats", "qzonePosts", "npcs", "apiConfig"].some((k) => Array.isArray((json?.data || json)?.[k]))
    )
      ctx.from = "ephone";
  }
  if (!ctx.from) throw Error("未识别完整备份。请选择原应用导出的 ZIP、JSON 或 GZ，不能只选图片专项。");
  if (ctx.expected && ctx.from !== ctx.expected)
    throw Error("文件来自 " + apps[ctx.from] + "，请检查原手机和转换方向。");
  ctx.progress(12, "正在核对数据结构…");
  let f;
  if (ctx.from === "float") {
    f = await readFloat(ctx);
    const account = (r) => str(r.chatAccountId);
    const keys = [...new Set([...f.sessions.map(account), ...f.posts.map(account)])].sort();
    if (keys.length > 1) {
      if (space == null) return { names: keys.map((k, i) => (k ? "聊天小号 " + (i + 1) : "主号")) };
      if (keys[space] === undefined) throw Error("请重新选择账号");
      const selected = (r) => account(r) === keys[space];
      f.sessions = f.sessions.filter(selected);
      f.posts = f.posts.filter(selected);
      const ids = new Set(f.sessions.map((s) => s.id)),
        posts = new Set(f.posts.map((p) => p.id));
      f.messages = f.messages.filter((m) => ids.has(m.sessionId));
      f.comments = f.comments.filter((c) => posts.has(c.postId));
      f.offline = f.offline.filter(([k]) => ids.has(k.split(":").slice(1).join(":")));
      ctx.notes.push("只迁移所选账号的聊天和动态，其余资料按共享数据处理。");
    }
  } else if (ctx.from === "sully") {
    const s = await readSully(ctx, file, space);
    if (s.names && !s.characters) return s;
    f = await toFloat(ctx, s);
    f.apis = apiList([
      ...arr(s.apiPresets).map((p) => ({ ...p.config, id: p.id, name: p.name })),
      s.apiConfig,
    ]);
    for (const c of s.characters) {
      if (!c.dialogueApi) continue;
      const a = c.dialogueApi;
      let preset = f.apis.find(
        (v) =>
          v.id === a.presetId ||
          (v.baseUrl === a.baseUrl && v.defaultModel === a.model && v.apiKey === a.apiKey),
      );
      if (!preset) {
        preset = apiList([{ ...a, id: "personal_" + c.id, name: c.name + " 专用" }])[0];
        if (preset) f.apis.push(preset);
      }
      if (!preset) continue;
      let b = f.bindings.characterBindings.find((b) => b.characterId === c.id);
      if (!b) {
        b = { characterId: c.id, defaults: {}, appOverrides: {} };
        f.bindings.characterBindings.push(b);
      }
      b.defaults.apiConfigId = preset.id;
    }
    f.bindings.globalDefaults.apiConfigId = (
      f.apis.find((v) => v.baseUrl === s.apiConfig?.baseUrl && v.defaultModel === s.apiConfig?.model) ||
      f.apis[0]
    )?.id;
  } else if (ctx.from === "nuo") {
    let db;
    if (nuoFiles) {
      const { readNuoFiles } = await import("./nuo-files.mjs");
      db = await readNuoFiles(ctx, nuoFiles);
      if (db.accounts) return db;
    } else {
      const root = json ?? JSON.parse(ctx.gzip.ungzip(new Uint8Array(await file.arrayBuffer()), { to: "string" }));
      db = root?.data?.structuredDB ?? root?.structuredDB;
      if (!Array.isArray(db?.characters))
        throw Error("缺少糯叽机角色表。若来自 GitHub，请用「糯叽机 JSON 恢复」选择原始文件夹，无需自行打包为 .gz。");
    }
    ctx.imagesOf = ctx.lookupImages;
    if (db.parts && nuoFiles) {
      const { fromNuoAccounts } = await import("./nuo-accounts.mjs");
      f = fromNuoAccounts(ctx, db.parts);
    } else f = fromNuo(ctx, db);
  } else if (ctx.from === "link")
    f = await fromLink(ctx, json || JSON.parse(await ctx.zip.file("link-backup.json").async("string")));
  else f = await ctx.ephone(json, { ...ctx.options, keyMode: "full" });
  f.storyGroups ??= [];
  f.apis = apiList(f.apis || []);
  f.offline ??= [];
  if (!f.characters.length && ctx.action !== "extract")
    throw Error("没有可迁移角色，请勾选角色卡后重新备份。");
  return f;
}
function select(ctx, f) {
  const o = ctx.options,
    keep = (k) => !o.modules || o.modules.includes(k);
  const restrict = Array.isArray(o.actors);
  const scoped = new Set(restrict ? o.actors.map(str) : f.characters.map((c) => str(c.id)));
  if (!scoped.size) throw Error("至少选择一位角色");
  const { actor } = links(f),
    match = (id) => scoped.has(str(id));
  if (restrict) {
    f.characters = f.characters.filter((c) => match(c.id));
    if (!f.characters.length) throw Error("所选角色不存在");
    f.bindings.characterBindings = arr(f.bindings.characterBindings).filter((b) => match(b.characterId));
    const defs = [f.bindings.globalDefaults, ...f.bindings.characterBindings.map((b) => b.defaults)];
    const ids = (k) => new Set(defs.flatMap((b) => arr(b?.[k])));
    const books = ids("worldBookIds");
    f.books = f.books.filter((b) => books.has(b.id));
    f.users = f.users.filter((u) => defs.some((b) => b?.userIdentityId === u.id));
    f.posts = f.posts.filter((p) => match(p.authorId) && p.authorType === "character");
    f.forum = null;
    ctx.notes.push(
      "指定角色时只带已绑定的身份和世界书，排除用户动态、论坛和含未选角色的群聊、剧情。API 按单独选项处理。",
    );
  }
  f.sessions = f.sessions.filter(
    (s) =>
      !restrict ||
      (s.isGroup ? arr(s.participantIds).length && s.participantIds.every(match) : match(actor(s))),
  );
  const ids = new Set(f.sessions.map((s) => s.id));
  f.offline = f.offline.filter(([k]) => ids.has(k.slice(k.indexOf(":") + 1)));
  f.memories = f.memories.filter((m) => keep("memory") && match(m.characterId));
  if (!keep("books")) {
    f.books = [];
    for (const b of [f.bindings.globalDefaults, ...arr(f.bindings.characterBindings).map((b) => b.defaults)])
      if (b) b.worldBookIds = [];
  }
  if (!keep("social")) {
    f.posts = [];
    f.forum = null;
  }
  const posts = new Set(f.posts.map((p) => p.id));
  f.comments = f.comments.filter((c) => posts.has(c.postId));
  if (!keep("story")) {
    f.stories = [];
    f.lines = [];
    f.offline = [];
    f.storyGroups = [];
  }
  if (restrict) {
    f.stories = f.stories.filter((s) => match(s.characterId) && arr(s.participantIds).every(match));
    const stories = new Set(f.stories.map((s) => s.id));
    f.lines = f.lines.filter((m) => stories.has(m.sessionId));
    f.storyGroups = [];
  }
  if (ctx.from === "float" && o.storyMode === "offline") {
    f.stories = [];
    f.lines = [];
    f.storyGroups = [];
  }
  if (ctx.from === "float" && ctx.to === "sully") {
    applyHistory(f, ctx.history, o, keep, match, ctx.notes);
    delete ctx.history;
    delete f.historyKV;
  } else if (ctx.to !== "float" && ctx.from === "float" && o.storyMode !== "story") {
    for (const [key, turns] of f.offline) {
      const sid = key.slice("ai_phone_chat_offline_turns:".length);
      if (!ids.has(sid)) continue;
      const s = f.sessions.find((c) => c.id === sid),
        id = "offline_" + sid;
      f.stories.push({ id, characterId: actor(s), title: "线下记录", updatedAt: s.updatedAt });
      for (const t of arr(turns))
        for (const role of ["user", "assistant"])
          if (t[role + "Content"])
            f.lines.push({
              id: id + "_" + f.lines.length,
              sessionId: id,
              role,
              rawContent: t[role + "Content"],
              createdAt: t.createdAt,
            });
    }
  }
  f.messages = f.messages.filter((m) => keep("chat") && ids.has(m.sessionId));
  if (!keep("chat") && !f.offline.length) {
    f.sessions = [];
    f.contacts = [];
  }
  if (ctx.from === "nuo" && ctx.to === "float" && f.offline.length)
    ctx.notes.push(
      "另写入 Float 线下记录 " +
        f.offline
          .filter(([k]) => k.startsWith("ai_phone_chat_offline_turns:"))
          .reduce((n, [k, v]) => n + v.length, 0) +
        " 轮（含剧情分隔）。",
    );
  if (restrict) f.contacts = f.contacts.filter((c) => match(c.characterId));
  if (!keep("api") || !["full", "blank"].includes(o.keyMode)) f.apis = [];
  for (const a of f.apis) if (o.keyMode !== "full") a.apiKey = "";
  const apiIds = new Set(f.apis.map((a) => a.id));
  for (const b of [f.bindings.globalDefaults, ...arr(f.bindings.characterBindings).map((b) => b.defaults)])
    if (b && !apiIds.has(b.apiConfigId)) delete b.apiConfigId;
}
async function media(ctx, f) {
  const stats = ctx.stats;
  let copied = 0,
    remote = 0,
    excluded = 0;
  const avatar = async (v) => (v ? await picture(ctx, v) : "");
  for (const c of f.characters) c.avatar = await avatar(c.avatar);
  for (const u of f.users) u.avatarUrl = await avatar(u.avatarUrl);
  const clean = async (value, key) => {
    if (ctx.options.light) {
      excluded++;
      return "";
    }
    const before = stats.missing;
    let url = "";
    try {
      url = await picture(ctx, value, key);
      if (url.startsWith("data:") && !ctx.decode(url)?.bytes.length) url = "";
    } catch {
      url = "";
    }
    if (!url) {
      if (stats.missing === before) stats.missing++;
    } else if (url.startsWith("data:")) copied++;
    else remote++;
    return url;
  };
  for (const m of f.messages) {
    if (
      !["image", "sticker"].includes(m.mediaType) &&
      !m.imageBackupRefs?.mediaUrl &&
      !ctx.images.has("AiPhoneChatDB/messages/" + m.id)
    )
      continue;
    const url = await clean(
      m.mediaUrl || m.mediaData?.stickerUrl || m.imageBackupRefs?.mediaUrl,
      "AiPhoneChatDB/messages/" + m.id,
    );
    delete m.imageBackupRefs;
    if (m.mediaData) delete m.mediaData.stickerUrl;
    if (url) {
      m.mediaType = "image";
      m.mediaUrl = url;
    } else {
      delete m.mediaUrl;
      delete m.mediaType;
      m.content = m.content || "[图片未迁入]";
    }
  }
  for (const p of f.posts) {
    if (p.photoUrl || p.imageBackupRefs?.photoUrl || ctx.images.has("AiPhoneMomentsDB/posts/" + p.id))
      p.photoUrl = await clean(p.photoUrl || p.imageBackupRefs?.photoUrl, "AiPhoneMomentsDB/posts/" + p.id);
    delete p.imageBackupRefs;
  }
  ctx.images.clear();
  ctx.cache.clear();
  ctx.cachedMedia.clear();
  ctx.zip = null;
  ctx.unpack = false;
  ctx.notes.push(
    "聊天及动态图片引用 · 本地 " +
      copied +
      " · 外链 " +
      remote +
      " · 主动排除 " +
      excluded +
      "。外链不联网补图。",
  );
}
async function output(ctx, f) {
  if (ctx.to === "sully") {
    ctx.toSully = true;
    await toSully(ctx, f);
    ctx.notes.push("世界书按词条迁入 " + ctx.stats.books + " 条。");
    return {
      messages: ctx.stats.messages,
      groups: ctx.stats.groups,
      lines: ctx.stats.lines,
      memories: ctx.stats.memory,
      books: f.books.filter((b) => arr(b.entries).length).length,
    };
  }
  if (ctx.to === "link") return writeLink(ctx, f);
  if (ctx.to === "nuo") return writeNuo(ctx, f);
  if (ctx.to === "ephone") return writeEphone(ctx, f);
  for (const c of f.characters) if (c.avatar) c.avatar = await picture(ctx, c.avatar);
  for (const u of f.users) if (u.avatarUrl) u.avatarUrl = await picture(ctx, u.avatarUrl);
  for (const m of f.messages) if (m.mediaUrl) m.mediaUrl = await picture(ctx, m.mediaUrl);
  for (const p of f.posts) if (p.photoUrl) p.photoUrl = await picture(ctx, p.photoUrl);
  writeFloat(ctx, f);
  return {};
}
export async function transfer(data, h) {
  const [from, to] = old[data.direction] || [data.from, data.to],
    options = data.options || {};
  const ctx = {
    ...h,
    action: data.action,
    expected: from,
    to,
    options,
    lookupImages: h.images,
    now: Date.now(),
    out: new h.Zip(),
    unpack: true,
    cache: new Map(),
    cachedMedia: new Map(),
    images: new Map(),
    blobs: new Map(),
    feed: new Map(),
    notes: [],
    stats: empty(),
  };
  const file = data.file || new Blob([data.buffer]);
  const f = await load(ctx, file, data.space, data.nuoFiles);
  if (f.accounts) return { type: "accounts", ...f };
  if (f.names) return { type: "spaces", names: f.names, from: ctx.from };
  const original = count(f);
  if (ctx.from === "float" && (to === "sully" || data.action === "scan")) {
    ctx.history = floatHistory(
      f,
      links(f).actor,
      ctx.now,
      data.action === "scan",
      data.action !== "scan" &&
        !["palace", "summaries"].includes(options.memoryMode) &&
        options.storyDates === true &&
        options.storyMode !== "offline" &&
        (!options.modules || options.modules.includes("story")),
    );
    if (data.action !== "scan") {
      const i = ctx.history.info;
      original.memories = i.base + i.story + i.offline;
      if (["palace", "summaries"].includes(options.memoryMode))
        return palaceFile(f, ctx.history, options, ctx.now);
    }
  }
  if (data.action === "scan")
    return {
      history: ctx.history?.info,
      ...(data.nuoFiles ? {
        notes: ctx.notes, diagnostic: ctx.diagnostic, partial: !!ctx.partial,
        accountMenu: ctx.accountMenu, identitySummary: ctx.identitySummary, manualRoles: ctx.manualRoles, identityChoices: ctx.identityChoices,
      } : {}),
      type: "scan",
      from: ctx.from,
      counts: original,
      actors: f.characters.map((c) => [str(c.id), str(c.name)]),
    };
  if (data.action === "extract")
    return {
      type: "extract",
      apis: [
        ...f.apis.map((a) => ({ ...a, category: "模型" })),
        ...apiList(arr(f.voices)).map((a) => ({ ...a, category: "语音" })),
        ...apiList(arr(f.imageSettings?.openaiPresets)).map((a) => ({ ...a, category: "图像" })),
      ],
    };
  if (!targets(ctx.from).includes(to)) throw Error("请重新选择支持的搬家方向");
  select(ctx, f);
  ctx.progress(55, "匹配图片和会话…");
  await media(ctx, f);
  ctx.progress(68, "整理目标数据…");
  const actual = count(f),
    extra = await output(ctx, f);
  let buffer = extra.buffer;
  if (!buffer)
    buffer = await ctx.out.generateAsync(
      { type: "arraybuffer", compression: "DEFLATE", compressionOptions: { level: 4 } },
      (m) => ctx.progress(78 + Math.floor(m.percent / 5), "正在打包…"),
    );
  const counts = { ...actual, ...extra };
  delete counts.buffer;
  const report = [
    "转换完成 · " + apps[ctx.from] + " → " + apps[to],
    "原始 → 生成（不代表目标端已恢复）",
    ...Object.keys(labels).map((k) => labels[k] + "  " + original[k] + " → " + counts[k]),
    "缺图 " +
      ctx.stats.missing +
      " 处 · 跳过 " +
      ctx.stats.skipped +
      " 项 · 特殊消息转文字 " +
      ctx.stats.plain +
      " 条",
    ...ctx.notes,
  ];
  if (f.forum) report.push("论坛转小红书 " + f.forum.notes.length + " 条");
  if (options.keyMode === "full") report.push("含明文密钥，请勿分享转换包。");
  report.push("保留原始备份，请先在空白环境试导。");
  return {
    type: "done",
    buffer,
    report,
    counts,
    filename:
      to +
      "-from-" +
      ctx.from +
      "-" +
      new Date().toISOString().slice(0, 10) +
      ({ nuo: ".json.gz", ephone: ".json" }[to] || ".zip"),
  };
}
