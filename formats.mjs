// Normalized records follow the Float backup schema. Only allowlisted fields cross app boundaries.
export const arr = (v) => (Array.isArray(v) ? v : []),
  str = (v) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
const ts = (v) => (Number.isFinite(+v) && +v > 0 ? +v : Date.parse(v) || Date.now()),
  iso = (v) => new Date(ts(v)).toISOString();
const index = (rows) => new Map(rows.map((r) => [str(r.id), r]));
function group(rows, field) {
  const out = new Map();
  for (const row of rows) {
    const id = str(row[field]);
    if (!out.has(id)) out.set(id, []);
    out.get(id).push(row);
  }
  return (id) => out.get(str(id)) || [];
}
const names = (s) => arr(s).map(str).filter(Boolean);
export function api(a, i = 0) {
  return {
    id: str(a.id) || "api_" + i,
    name: str(a.name) || "迁入方案 " + (i + 1),
    provider: str(a.provider || a.apiType || a.protocol) || "Custom",
    baseUrl: str(a.baseUrl || a.apiUrl || a.proxyUrl || a.apiEndpoint),
    apiKey: str(a.apiKey),
    defaultModel: str(
      a.defaultModel || a.model || arr(a.models).find((m) => m.selected)?.id || arr(a.models)[0]?.id,
    ),
    temperature: a.temperature ?? 1,
    streamingMode: a.streamingMode ?? a.stream ?? true,
    enableImageRecognition: !!a.enableImageRecognition,
    enableImageGeneration: false,
  };
}
export function apiList(rows) {
  const out = [],
    seen = new Set();
  for (const r of rows) {
    if (!r) continue;
    const a = api(r, out.length);
    if (!a.apiKey && !a.baseUrl && !a.defaultModel) continue;
    if (
      !r.name &&
      !r.id &&
      out.some((b) => b.baseUrl === a.baseUrl && b.defaultModel === a.defaultModel && b.apiKey === a.apiKey)
    )
      continue;
    const sig = JSON.stringify([a.name, a.baseUrl, a.defaultModel, a.apiKey]);
    if (seen.has(sig)) continue;
    seen.add(sig);
    if (out.some((b) => b.id === a.id)) a.id = "preset_" + out.length + "_" + a.id;
    out.push(a);
  }
  return out;
}
export function fromNuo(ctx, d) {
  if (!Array.isArray(d?.characters)) throw Error("缺少糯叽机角色表，请确认备份格式");
  const images = ctx.imagesOf(d),
    characters = ctx.cards(d, images),
    users = ctx.users(arr(d.users)[0], images);
  for (const sticker of arr(d.stickerStore)) {
    const url = images.get(str(sticker.dataRef));
    if (url && sticker.hash) images.set(str(sticker.hash), url);
  }
  const { messages, sessions, contacts } = ctx.chat(d, characters, images);
  const conv = ctx.stories(d, null, ctx.options.storyMode || "story", ctx.options.stripStatus);
  const { posts, comments } = ctx.moments(d, images),
    books = ctx.books(d);
  const kv = new Map(arr(d.globalSettings).map((v) => [v.key, v.value]));
  const root = kv.get("apiSettings") || {};
  const apis = apiList([
    ...arr(kv.get("apiPresets")).map((v) => ({ ...v.mainApi, name: v.name, id: v.id })),
    { apiUrl: root.mainApiUrl, apiKey: root.mainApiKey, model: root.mainApiModel, provider: root.apiType },
  ]);
  const defaultApi =
    apis.find((a) => a.baseUrl === root.mainApiUrl && a.defaultModel === root.mainApiModel) || apis[0];
  const bindings = {
    appDefaults: {},
    globalDefaults: {
      apiConfigId: defaultApi?.id,
      userIdentityId: users[0]?.id,
      worldBookIds: d.worldBooks?.filter((b) => b.isGlobal).map((b) => str(b.id)) || [],
    },
    characterBindings: d.characters.map((c) => ({
      characterId: str(c.id),
      defaults: { worldBookIds: names(c.worldBook) },
      appOverrides: {},
    })),
  };
  const lookup = new Map();
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i],
      raw = d.messages[i];
    const key = m.sessionId + "/" + raw.id;
    if (raw._id != null) m.id = "nuo_" + str(raw._id);
    if (!lookup.has(key)) lookup.set(key, m.id);
    if (raw.imageRef || raw.imageUrl || raw.stickerRef || raw.stickerUrl || raw.mediaRef)
      m.mediaType = "image";
    if (typeof raw.content === "object" && m.content === "[object Object]")
      m.content = str(raw.content?.text) || "[特殊消息]";
  }
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (m.mediaData?.quoteMessageId)
      m.mediaData.quoteMessageId = lookup.get(m.sessionId + "/" + m.mediaData.quoteMessageId) || "";
  }
  const bySession = group(messages, "sessionId");
  for (const s of sessions) s.lastMessageId = bySession(s.id).at(-1)?.id;
  let forum;
  if (ctx.options.includeForum && ctx.to === "float") {
    const posts = arr(d.forumItems)
      .filter((a) => str(a.key).startsWith("posts_"))
      .map((r) => r.data)
      .filter(Boolean);
    const old = arr(d.forumData)
      .filter((a) => str(a.key).startsWith("posts_"))
      .flatMap((r) => arr(r.value));
    const merged = new Map([...old, ...posts].map((p, i) => [p.id ?? i, p]));
    forum = ctx.forum(
      { forumData: [{ key: "posts_all", value: [...merged.values()] }] },
      arr(d.users)[0],
      images,
    );
  }
  return {
    characters,
    users,
    sessions,
    contacts,
    messages,
    posts,
    comments,
    books,
    bindings,
    apis,
    memories: ctx.memories(d),
    stories: conv.storySessions,
    lines: conv.storyMessages,
    offline: conv.offlineKv,
    forum,
  };
}

export async function fromLink(ctx, raw) {
  const s = raw.snapshot;
  if (raw.app !== "LINK" || raw.backupVersion !== 2 || !Array.isArray(s?.characters))
    throw Error("请选择 Link v2 完整 ZIP 备份");
  const stickers = index(arr(s.stickers));
  const media = index(arr(raw.media));
  for (const [id, m] of media) ctx.blobs.set(id, { path: m.path, size: m.byteLength, type: m.mimeType });
  const img = (v) => str(v).replace(/^link-backup-media:\/\//, "blobref:");
  const users = arr(s.users).map((u) => ({
    id: str(u.id),
    name: u.name || u.nickname || "我",
    bio: str(u.description),
    avatarUrl: img(u.avatar),
  }));
  const characters = s.characters.map((c) => ({
    id: str(c.id),
    name: c.name || c.nickname || "角色",
    persona: str(c.description),
    avatar: img(c.avatar),
    createdAt: iso(c.createdAt),
    updatedAt: iso(c.lastSeen),
    tags: [],
  }));
  const contacts = characters.map((c) => ({ id: c.id, characterId: c.id, addedAt: c.createdAt }));
  const sessions = [],
    messages = [],
    stories = [],
    lines = [],
    memories = [],
    actors = index(characters);
  const conv = index(arr(s.conversations));
  for (const [id, c] of conv) {
    if (!actors.has(str(c.charId))) continue;
    sessions.push({
      id,
      contactId: str(c.charId),
      userIdentityId: str(c.userId),
      updatedAt: iso(c.updatedAt),
      unreadCount: 0,
      isGroup: false,
    });
  }
  const known = index(sessions),
    onlineByActor = new Map(),
    storyIds = new Set();
  for (const m of arr(s.messages)) {
    const sid = str(m.conversationId),
      c = conv.get(sid);
    if (!known.has(sid)) {
      ctx.stats.skipped++;
      continue;
    }
    const role = m.sender === "user" ? "user" : m.sender === "system" ? "system" : "assistant";
    const content =
      str(m.content) || str(m.voice?.transcript) || str(m.image?.description) || str(m.sticker?.description);
    const row = { id: str(m.id), role, sessionId: sid, createdAt: iso(m.createdAt) };
    if (m.mode === "offline") {
      const id = "link_story_" + sid;
      if (!storyIds.has(id)) {
        storyIds.add(id);
        stories.push({
          id,
          title: c.title || "线下记录",
          characterId: str(c.charId),
          updatedAt: iso(c.updatedAt),
        });
      }
      lines.push({ ...row, sessionId: id, rawContent: content || "[线下图片]" });
      if (m.image?.url) ctx.stats.skipped++;
    } else {
      const image = img(
        m.image?.url ||
          m.sticker?.cachedImageUrl ||
          stickers.get(str(m.sticker?.stickerId))?.cachedImageUrl ||
          m.sticker?.imageUrl,
      );
      const message = {
        ...row,
        content: content || "[特殊消息]",
        order: m.timelineSequence ?? messages.length,
        status: "read",
      };
      if (image || m.image?.kind === "local") {
        message.mediaUrl = image;
        message.mediaType = "image";
      }
      messages.push(message);
      known.get(sid).lastMessageId = row.id;
      onlineByActor.set(str(c.charId), sid);
    }
  }
  for (const e of arr(s.memoryEpisodes)) {
    if (
      e.forgottenAt ||
      ["forgotten", "deleted"].includes(e.status) ||
      !e.narrative ||
      !actors.has(str(e.characterId))
    )
      continue;
    memories.push({
      id: str(e.id),
      characterId: str(e.characterId),
      content: str(e.narrative),
      type: "long_term",
      sourceApp: "chat",
      importance: 0.7,
      createdAt: iso(e.createdAt),
      updatedAt: iso(e.updatedAt),
    });
  }
  const books = arr(s.worldBooks).map((b) => ({
    id: str(b.id),
    name: b.title,
    createdAt: ctx.now,
    updatedAt: ctx.now,
    entries: (arr(b.entries).length ? b.entries : b.content ? [b] : []).map((e, i) => ({
      uid: str(e.id) || str(i),
      comment: e.title,
      key: names(e.keys).join(","),
      content: str(e.content),
      constant: e.activation === "constant",
      disable: b.enabled === false || e.enabled === false,
      depth: e.depth,
      position: "before_char",
      insertion_order: e.order ?? i,
    })),
  }));
  const bindings = {
    globalDefaults: {
      userIdentityId: str(s.settings?.activeUserId) || users[0]?.id,
      worldBookIds: arr(s.worldBooks)
        .filter((b) => b.scope === "global")
        .map((b) => str(b.id)),
    },
    appDefaults: {},
    characterBindings: s.characters.map((c) => ({
      characterId: str(c.id),
      defaults: {
        userIdentityId: str(c.boundUserId) || users[0]?.id,
        worldBookIds: names(c.localWorldBookIds),
      },
      appOverrides: {},
    })),
  };
  const posts = [],
    comments = [];
  for (const p of arr(s.voomPosts)) {
    const authorId = str(p.charId) || "user";
    posts.push({
      id: str(p.id),
      authorId,
      authorType: actors.has(authorId) ? "character" : "user",
      authorName: str(p.authorName),
      content: str(p.content),
      photoDescription: str(p.imageDescription),
      photoUrl: img(p.imageUrl),
      createdAt: iso(p.createdAt),
      visibility: names(p.conversationIds)
        .map((k) => str(conv.get(k)?.charId))
        .filter(Boolean),
      likes: arr(p.likes).map((a) => ({
        authorId: str(a),
        authorName: str(a),
        authorType: "npc",
        createdAt: iso(p.createdAt),
      })),
    });
    for (const c of arr(p.comments))
      comments.push({
        postId: str(p.id),
        id: str(c.id),
        authorId: str(c.charId) || "npc",
        authorType: c.charId ? "character" : "npc",
        authorName: str(c.authorName),
        content: str(c.content),
        createdAt: iso(c.createdAt),
      });
  }
  ctx.notes.push("Link 线下消息转为剧情。仅迁移有效事件记忆，不还原记忆图谱、向量和小剧场。");
  return {
    users,
    characters,
    sessions,
    contacts,
    messages,
    stories,
    lines,
    memories,
    books,
    bindings,
    posts,
    comments,
    apis: apiList([...arr(s.settings?.apiVendors), s.settings]),
  };
}
export function links(f) {
  const people = index(f.characters),
    contacts = index(f.contacts),
    chats = index(f.sessions);
  const actor = (s) => str(contacts.get(str(s?.contactId))?.characterId || s?.characterId || s?.contactId);
  const defaults = (id) =>
    f.bindings.characterBindings?.find((b) => str(b.characterId) === str(id))?.defaults || {};
  const profile = f.users.find((u) => u.id === f.bindings.globalDefaults?.userIdentityId) ||
    f.users[0] || { id: "me", name: "我" };
  const owner = (id) => str(defaults(id).userIdentityId || profile.id);
  const byChat = group(f.messages, "sessionId"),
    byStory = group(f.lines, "sessionId"),
    comments = group(f.comments, "postId");
  return { people, chats, actor, defaults, profile, owner, byChat, byStory, comments };
}
const emptyTables = (keys) => Object.fromEntries(keys.split(" ").map((k) => [k, []]));
export async function writeLink(ctx, f) {
  const { people, actor, defaults, profile, owner, comments } = links(f);
  const media = [],
    seen = new Map();
  function ref(v) {
    if (!v || !str(v).startsWith("data:")) return v || "";
    if (seen.has(v)) return seen.get(v);
    const { bytes, mimeType } = ctx.decode(v);
    const id = "yumo_" + media.length,
      path = "media/" + id + "." + mimeType.split("/")[1];
    ctx.out.file(path, bytes, { compression: "STORE" });
    media.push({ id, path, byteLength: bytes.length, mimeType });
    seen.set(v, "link-backup-media://" + id);
    return seen.get(v);
  }
  const users = (f.users.length ? f.users : [profile]).map((u) => ({
    id: u.id,
    name: u.name,
    nickname: u.name,
    description: u.bio || u.customSettings || "",
    avatar: ref(u.avatarUrl),
    signature: "",
    boundCharacterIds: f.characters.filter((c) => owner(c.id) === u.id).map((c) => c.id),
  }));
  const characters = f.characters.map((c) => ({
    id: c.id,
    name: c.name,
    nickname: c.name,
    description: c.persona || c.description || "",
    avatar: ref(c.avatar),
    boundUserId: owner(c.id),
    localWorldBookIds: defaults(c.id).worldBookIds || [],
    signature: "",
    relationship: "",
    lastSeen: ts(c.updatedAt),
  }));
  const conversations = [],
    messages = [],
    ids = new Map(),
    convByActor = new Map();
  function add(id, charId, title, updatedAt, mode, userId) {
    if (!people.has(charId)) return;
    conversations.push({
      id,
      userId: users.find((u) => u.id === userId)?.id || owner(charId),
      charId,
      title,
      activeMode: mode,
      updatedAt: ts(updatedAt),
      unreadCount: 0,
      summary: "",
    });
    if (!convByActor.has(charId)) convByActor.set(charId, id);
    ids.set(id, charId);
  }
  for (const s of f.sessions)
    if (!s.isGroup) add(s.id, actor(s), people.get(actor(s))?.name, s.updatedAt, "online", s.userIdentityId);
  for (const c of characters)
    if (!convByActor.has(c.id)) add("chat_" + c.id, c.id, c.name, c.lastSeen, "online");
  for (const s of f.stories) add("story_" + s.id, str(s.characterId), s.title, s.updatedAt, "offline");
  function line(m, mode, id) {
    if (!ids.has(id)) {
      ctx.stats.skipped++;
      return;
    }
    const row = {
      id: mode + "_" + m.id,
      conversationId: id,
      sender: m.role === "assistant" ? "char" : m.role,
      mode,
      createdAt: ts(m.createdAt),
      status: "sent",
      content: str(m.content || m.rawContent),
      timelineSequence: messages.length + 1,
    };
    if (m.mediaUrl)
      row.image = {
        kind: "local",
        url: ref(m.mediaUrl),
        mimeType: m.mediaUrl.match(/^data:([^;]+)/)?.[1] || "image/jpeg",
        description: row.content,
      };
    messages.push(row);
  }
  for (const m of f.messages) line(m, "online", m.sessionId);
  for (const m of f.lines) line(m, "offline", "story_" + m.sessionId);
  const worldBooks = f.books.map((b) => ({
    id: b.id,
    title: b.name,
    content: "",
    scope: f.bindings.globalDefaults?.worldBookIds?.includes(b.id) ? "global" : "local",
    enabled: true,
    entries: arr(b.entries).map((e) => ({
      id: str(e.uid),
      title: e.comment,
      content: e.content,
      keys: str(e.key).split(",").filter(Boolean),
      secondaryKeys: [],
      activation: e.constant ? "constant" : "priority",
      enabled: !e.disable,
      order: e.insertion_order,
      depth: e.depth || 4,
      probability: 100,
    })),
  }));
  const voomPosts = f.posts.map((p) => ({
    id: p.id,
    charId: p.authorType === "user" ? "" : p.authorId,
    authorName: p.authorName || people.get(p.authorId)?.name || profile.name,
    conversationId: convByActor.get(p.authorId),
    conversationIds: names(p.visibility)
      .map((a) => convByActor.get(a))
      .filter(Boolean),
    content: p.content,
    createdAt: ts(p.createdAt),
    imageDescription: p.photoDescription,
    imageUrl: ref(p.photoUrl),
    likes: arr(p.likes).map((l) => l.authorId),
    comments: comments(p.id).map((c) => ({
      id: c.id,
      authorName: c.authorName || people.get(c.authorId)?.name || profile.name,
      content: c.content,
      createdAt: ts(c.createdAt),
    })),
  }));
  const memoryEpisodes = f.memories.map((m) => ({
    id: m.id,
    brainId: owner(m.characterId) + ":" + m.characterId,
    characterId: m.characterId,
    userId: owner(m.characterId),
    conversationId: convByActor.get(m.characterId),
    channel: "online",
    status: "active",
    sourceMessageIds: [],
    title: "迁入记忆",
    narrative: m.content,
    createdAt: ts(m.createdAt),
    updatedAt: ts(m.updatedAt),
    salience: m.importance ?? 0.7,
  }));
  const settings = { activeUserId: profile.id };
  if (f.apis.length)
    Object.assign(settings, {
      apiEndpoint: f.apis[0].baseUrl,
      apiKey: f.apis[0].apiKey,
      model: f.apis[0].defaultModel,
      apiVendors: f.apis.map((a) => ({
        id: a.id,
        name: a.name,
        enabled: true,
        apiUrl: a.baseUrl,
        apiKey: a.apiKey,
        models: [{ id: a.defaultModel, selected: true }],
      })),
    });
  const snapshot = {
    users,
    characters,
    conversations,
    messages,
    worldBooks,
    voomPosts,
    memoryEpisodes,
    settings,
    ...emptyTables(
      "profileThemes profileHomepages smallTheaterTopics smallTheaters musicFavoriteTracks musicCommentThreads stickerGroups stickers conversationSettings generatedImages favorites memoryEntities memoryAssertions memoryEdges memoryThemes memoryStateSnapshots memoryEmbeddings fanficBooks fanficChapters fanficComments fanficTopics fanficGenerationJobs walletAccounts walletTransactions shopStorefronts shopProducts shopCartItems shopWishlistItems shopOrders shopMoments roleSocialAccounts userSocialAccounts roleContentDrafts roleOutboundTasks roleOperationPolicies roleOperationAudits",
    ),
  };
  ctx.out.file(
    "link-backup.json",
    JSON.stringify({
      app: "LINK",
      backupVersion: 2,
      archive: "zip-media-v1",
      exportedAt: ctx.now,
      snapshot,
      media,
    }),
  );
  ctx.notes.push("Link 仅按 v2 样本生成，未验证真机恢复。剧情转线下，群聊无法匹配。请在空白环境试导。");
  return {
    messages: messages.filter((m) => m.mode === "online").length,
    lines: messages.filter((m) => m.mode === "offline").length,
    groups: 0,
  };
}
export function writeNuo(ctx, f) {
  const { profile: u, people, actor, chats, defaults, byStory, comments } = links(f),
    now = ctx.now;
  const uid = "uid_" + u.id;
  const imageStore = [],
    seen = new Map();
  const ref = (v) => {
    if (!v) return;
    if (seen.has(v)) return seen.get(v);
    const id = imageStore.length + 1;
    imageStore.push({ id, data: v, createdAt: now });
    seen.set(v, id);
    return id;
  };
  const worldBooks = f.books.map((b, i) => ({
    id: now + i,
    title: b.name,
    description: b.description || "",
    isGlobal: arr(f.bindings.globalDefaults?.worldBookIds).includes(b.id),
    entries: arr(b.entries).map((e) => ({
      uid: str(e.uid),
      name: e.comment,
      keys: str(e.key),
      content: e.content,
      constant: !!e.constant,
      enabled: !e.disable,
      type: e.use_regex ? "regex" : "normal",
      priority: "medium",
    })),
  }));
  const mapBook = new Map(f.books.map((b, i) => [b.id, str(worldBooks[i].id)]));
  const characters = f.characters.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.persona || c.description || "",
    aliases: arr(c.tags).join(", "),
    type: "main",
    group: "Default",
    gender: c.gender || "",
    worldBook: arr(defaults(c.id).worldBookIds)
      .map((k) => mapBook.get(k))
      .filter(Boolean),
    boundTo: [],
    imageRef: ref(c.avatar),
    _rev: now,
  }));
  const groups = f.sessions
    .filter((s) => s.isGroup)
    .map((s) => ({
      id: s.id,
      name: s.groupName,
      members: s.participantIds,
      createdAt: ts(s.updatedAt),
      updatedAt: ts(s.updatedAt),
    }));
  const messages = [];
  for (const m of f.messages) {
    const s = chats.get(str(m.sessionId)),
      who = actor(s);
    if (!s || (!s.isGroup && !people.has(who))) {
      ctx.stats.skipped++;
      continue;
    }
    const n = messages.length + 1;
    messages.push({
      id: now + n,
      _id: n,
      characterId: s.isGroup ? s.id : who,
      userId: uid,
      sender: m.role === "user" ? "me" : m.role === "system" ? "system" : "them",
      ...(s.isGroup ? { groupId: s.id, senderCharacterId: m.senderCharacterId } : {}),
      text: str(m.content),
      timestamp: ts(m.createdAt),
      imageRef: ref(m.mediaUrl),
    });
  }
  const tmSessions = [],
    tmStories = [];
  for (const s of f.stories) {
    const rows = byStory(s.id);
    if (!rows.length) continue;
    const id = tmSessions.length + 1;
    tmSessions.push({
      _id: id,
      userId: uid,
      characterId: s.characterId,
      name: s.title || "剧情",
      type: "this-moment",
      completed: true,
      createdAt: ts(rows[0].createdAt),
      lastActiveAt: ts(rows.at(-1).createdAt),
    });
    for (const m of rows)
      tmStories.push({
        _id: tmStories.length + 1,
        userId: uid,
        sessionId: id,
        characterId: s.characterId,
        content: ctx.clean(m.rawContent || m.content, ctx.options.stripStatus),
        role: m.role === "assistant" ? "char" : m.role,
        timestamp: ts(m.createdAt),
      });
  }
  const userPosts = f.posts.map((p, i) => {
    const r = ref(p.photoUrl),
      cs = comments(p.id);
    const a = (l) => ({
      userId: l.authorType === "user" ? uid : l.authorId,
      name: l.authorName || people.get(l.authorId)?.name || u.name,
      timestamp: ts(l.createdAt),
    });
    return {
      ...a(p),
      id: now + i,
      _id: i + 1,
      userId: uid,
      isCharacterPost: p.authorType === "character",
      charUserId: p.authorType === "character" ? p.authorId : undefined,
      location: p.location || "",
      imageRefs: r ? [r] : [],
      images: [],
      imagePrompt: p.photoDescription || "",
      note: p.content,
      allowedUsers: p.visibility || [],
      allowedGroups: [],
      mentions: [],
      visibility: "Public",
      likes: arr(p.likes).map(a),
      comments: cs.map((c) => ({ ...a(c), id: c.id, replyTo: c.replyToCommentId, content: c.content })),
    };
  });
  const summaryEntries = f.memories.map((m) => ({
    id: m.id,
    characterId: m.characterId,
    userId: uid,
    summary: m.content,
    content: m.content,
    date: ts(m.createdAt),
    source: "chat",
    importance: m.importance ?? 0.7,
    keywords: [],
    topics: [],
  }));
  const globalSettings = [];
  if (f.apis.length) {
    const a = f.apis[0];
    globalSettings.push(
      {
        key: "apiSettings",
        value: {
          mainApiUrl: a.baseUrl,
          mainApiKey: a.apiKey,
          mainApiModel: a.defaultModel,
          apiType: a.provider,
          temperature: a.temperature,
          streamingMode: a.streamingMode,
        },
      },
      {
        key: "apiPresets",
        value: f.apis.map((v) => ({
          id: v.id,
          name: v.name,
          mainApi: { apiUrl: v.baseUrl, apiKey: v.apiKey, model: v.defaultModel, temperature: v.temperature },
        })),
      },
    );
  }
  const structuredDB = {
    ...emptyTables(
      "userState regexRules _migration mcpServers naiVibeCache calendarData customCalendars avatarFrames tachieVariants charPastStories memory rowFieldItems callLogs favorites friendRequests tmFavorites multiSceneSessions multiSceneStories multiSceneCastSettings multiSceneSessionSettings multiSceneSessionSummaries userMessages ttsAudio stickerStore thinkingStore shareLinkMeta chatSettingsPresets xinsheng xinshengRounds quickReplies commitments characterLifeState chatVariables groupSettings groupTempChats userLinks stickers kaomojis roleStickers assets forumData forumItems",
    ),
    characters,
    users: [
      {
        id: u.id,
        uid,
        name: u.name,
        intro: u.bio || u.customSettings || "",
        avatarRef: ref(u.avatarUrl),
        signature: "",
        _rev: now,
      },
    ],
    globalSettings,
    chatSettings: characters.map((c) => ({ userId: uid, characterId: c.id })),
    imageStore,
    worldBooks,
    groupChats: groups.length ? [{ userId: uid, groups }] : [],
    messages,
    userPosts,
    summaryEntries,
    tmSessions,
    tmStories,
  };
  const bytes = ctx.gzip.gzip(
    JSON.stringify({
      version: 5,
      timestamp: now,
      appVersion: "yumo-2.0",
      userAgent: "yumo",
      data: { indexedDB: {}, localStorage: { tm_last_userId: uid }, structuredDB },
      metadata: { source: "yumo" },
    }),
  );
  ctx.notes.push("糯叽机按 v5 格式生成，群聊、记忆和图片请在空白环境核对。");
  return { buffer: bytes.buffer, messages: messages.length, lines: tmStories.length };
}
export function writeEphone(ctx, f) {
  const { profile, people, actor, defaults, byChat, byStory, comments } = links(f);
  const history = (list) =>
    list.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.mediaUrl || m.content || m.rawContent || "",
      timestamp: ts(m.createdAt),
      senderName: m.senderName || people.get(m.senderCharacterId)?.name,
      ...(m.mediaUrl
        ? {
            type: m.role === "user" ? "user_photo" : "ai_image",
            description: m.content,
            imageUrl: m.mediaUrl,
          }
        : { type: "text" }),
    }));
  const chats = f.characters.map((c) => ({
    id: c.id,
    name: c.name,
    avatar: c.avatar || "",
    isGroup: false,
    settings: {
      aiPersona: c.persona,
      aiAvatar: c.avatar,
      linkedWorldBookIds: [
        ...arr(f.bindings.globalDefaults?.worldBookIds),
        ...arr(defaults(c.id).worldBookIds),
      ],
    },
    history: [],
  }));
  const map = index(chats);
  for (const s of f.sessions) {
    const list = history(byChat(s.id));
    if (s.isGroup)
      chats.push({
        id: s.id,
        name: s.groupName,
        isGroup: true,
        members: names(s.participantIds).map((id) => ({ id, originalName: people.get(id)?.name })),
        settings: {},
        history: list,
      });
    else if (map.has(actor(s))) map.get(actor(s)).history.push(...list);
    else ctx.stats.skipped += list.length;
  }
  for (const s of f.stories) map.get(str(s.characterId))?.history.push(...history(byStory(s.id)));
  const worldBooks = f.books.map((b) => ({ id: b.id, name: b.name, content: b.entries }));
  const qzonePosts = f.posts.map((p) => ({
    id: p.id,
    authorId: p.authorType === "user" ? "user" : p.authorId,
    content: p.content,
    imageUrl: p.photoUrl,
    image_prompt: p.photoDescription,
    timestamp: ts(p.createdAt),
    comments: comments(p.id).map((c) => ({
      text: c.content,
      commenterName: c.authorName || people.get(c.authorId)?.name || profile.name,
      timestamp: ts(c.createdAt),
    })),
  }));
  const apiPresets = f.apis.map((a) => ({
    id: a.id,
    name: a.name,
    model: a.defaultModel,
    proxyUrl: a.baseUrl,
    apiKey: a.apiKey,
  }));
  ctx.notes.push("按 ePhone Legacy 生成。剧情并入私聊，角色记忆、点赞不迁移。不同分支版本请先试导。");
  return {
    buffer: new TextEncoder().encode(
      JSON.stringify({
        chats,
        worldBooks,
        qzonePosts,
        qzoneSettings: [{ nickname: profile.name, avatar: profile.avatarUrl }],
        apiConfig: apiPresets.slice(0, 1),
        apiPresets: apiPresets.slice(1),
      }),
    ).buffer,
    messages: chats.reduce((n, c) => n + c.history.length, 0),
    memories: 0,
    lines: 0,
  };
}
