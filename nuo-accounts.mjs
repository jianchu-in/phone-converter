// Float resolves a single identity per character, and indexes memories by
// character id. Keep each (source user, character) pair in a separate scope.
import { arr, str, fromNuo } from "./formats.mjs?v=20";

const single = (set) => set?.size === 1 ? set.values().next().value : "";
function remember(map, key, owner) {
  if (!key || !owner) return;
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(owner);
}
const groupsOf = (r) => Array.isArray(r.groups) ? r.groups : [r];
const actorId = (r) => str(r.groupId) || str(r.characterId);

export function splitNuo(db, ctx, choices, profiles, ownerOf) {
  const owners = choices.filter(Boolean);
  const parts = new Map();
  const get = (key) => {
    if (!parts.has(key)) {
      const name = key ? "用户 " + (owners.indexOf(key) + 1) : "待核对";
      parts.set(key, {
        users: [profiles.get(key) || { name }], characters: [], messages: [],
        groupChats: [], worldBooks: [], imageStore: [], stickerStore: [],
        accepts: (r) => !str(r.userId) || ownerOf(r) === key,
      });
    }
    return parts.get(key);
  };
  owners.forEach(get);
  const roleOwners = new Map(), storyOwners = new Map(), cardCounts = new Map();
  for (const c of db.characters) {
    cardCounts.set(str(c.id), (cardCounts.get(str(c.id)) || 0) + 1);
    remember(roleOwners, str(c.id), ownerOf(c));
    for (const ref of arr(c.boundTo)) {
      const owner = ownerOf({ userId: ref?.userId ?? ref });
      if (parts.has(owner)) remember(roleOwners, str(c.id), owner);
    }
  }
  for (const table of ["messages", "chatSettings", "memory", "summaryEntries", "tmSessions", "tmStories"]) {
    for (const r of arr(db[table])) {
      remember(roleOwners, actorId(r), ownerOf(r));
      if (table === "tmSessions" || table === "tmStories")
        remember(storyOwners, str(table === "tmSessions" ? r.id ?? r._id : r.sessionId), ownerOf(r));
    }
  }
  for (const row of arr(db.groupChats)) {
    for (const group of groupsOf(row)) {
      const owner = ownerOf(row);
      remember(roleOwners, str(group?.id), owner);
      for (const member of arr(group?.members)) remember(roleOwners, str(member), owner);
    }
  }
  // Resolve missing owner tags only when every available link agrees.
  const assignments = new Map(arr(ctx.options.assignments));
  const resolve = (cid) => {
    const linked = roleOwners.get(cid);
    const manual = assignments.get(cid);
    if (!linked?.size && parts.has(manual) && manual) return manual;
    return single(linked);
  };
  const needed = new Set();
  for (const row of arr(db.groupChats)) {
    for (const g of groupsOf(row)) {
      const owner = ownerOf(row) || resolve(str(g?.id));
      get(owner).groupChats.push({ groups: [g] });
      for (const member of arr(g?.members)) {
        if (owner) remember(roleOwners, str(member), owner);
        else needed.add(str(member));
      }
    }
  }
  for (const story of arr(db.tmSessions))
    remember(storyOwners, str(story.id ?? story._id), ownerOf(story) || resolve(actorId(story)));
  for (const table of ["messages", "memory", "summaryEntries", "tmSessions", "tmStories", "userPosts"]) {
    for (const row of arr(db[table])) {
      const cid = actorId(row) || str(row.charUserId);
      const session = table === "tmSessions" ? row.id ?? row._id : table === "tmStories" ? row.sessionId : null;
      const owner = ownerOf(row) || single(storyOwners.get(str(session))) || resolve(cid);
      const part = get(owner);
      (part[table] ??= []).push(row);
      if (!owner && cid) needed.add(cid);
    }
  }
  const manualRoles = [];
  for (const c of db.characters) {
    const cid = str(c.id), explicit = ownerOf(c);
    // Multiple cards with the same source id keep their own personas.
    // A single source card may be referenced by several users' conversations.
    if (explicit && cardCounts.get(cid) > 1) {
      get(explicit).characters.push(c);
      continue;
    }
    const linked = roleOwners.get(cid);
    if (!linked?.size) {
      manualRoles.push({ id: cid, name: str(c.name), owner: resolve(cid) });
      get(resolve(cid)).characters.push(c);
    } else {
      for (const owner of linked) get(owner).characters.push(c);
      if (needed.has(cid)) get("").characters.push(c);
    }
  }
  for (const table of ["worldBooks", "imageStore", "stickerStore"]) {
    for (const row of arr(db[table])) {
      if (!str(row.userId)) for (const part of parts.values()) part[table].push(row);
      else parts.get(ownerOf(row))?.[table].push(row);
    }
  }
  const result = [...parts.values()];
  const copies = result.reduce((n, part) => n + part.characters.length, 0) - db.characters.length;
  if (copies) ctx.notes.push("同一角色关联多个身份，另生成 " + copies + " 张独立角色卡，分别保存聊天和记忆。");
  if (parts.has("")) ctx.notes.push("无法唯一确定用户的资料单列在「待核对」身份下，请核对后再导入。");
  const missing = owners.filter((k) => !profiles.has(k)).length;
  if (missing) ctx.notes.push(missing + " 个用户编号缺少个人资料，使用编号占位，不推测真实姓名。");
  ctx.notes.push("Float 使用角色绑定区分身份。群聊按用户分开保留，继续群聊时请核对当前全局身份。");
  ctx.manualRoles = manualRoles;
  ctx.identityChoices = owners.map((key) => ({ key, name: str(get(key).users[0].name) }));
  return result;
}

export function fromNuoAccounts(ctx, parts) {
  const out = { bindings: { globalDefaults: {}, appDefaults: {}, characterBindings: [] }, apis: [] };
  const sharedBooks = new Map(), seen = new Set(), repeated = new Set();
  for (const part of parts) for (const c of part.characters) {
    if (seen.has(str(c.id))) repeated.add(str(c.id));
    seen.add(str(c.id));
  }
  ctx.identitySummary = [];
  for (const [index, part] of parts.entries()) {
    const f = fromNuo(ctx, part);
    const scope = (id) => id ? "nu" + (index + 1) + "_" + id : id;
    const user = f.users[0];
    user.id = scope("identity");
    if (!index) out.bindings.globalDefaults.userIdentityId = user.id;
    const label = user.name + " · " + (index + 1);
    ctx.identitySummary.push({ name: user.name, roles: f.characters.map((c) => c.name),
      messages: f.messages.length, memories: f.memories.length, groups: f.sessions.filter((s) => s.isGroup).length });
    const books = new Map();
    f.books = f.books.filter((book, i) => {
      const raw = part.worldBooks[i], initial = book.id;
      if (sharedBooks.has(raw)) {
        books.set(initial, sharedBooks.get(raw));
        return false;
      }
      book.id = scope(book.id);
      sharedBooks.set(raw, book.id);
      books.set(initial, book.id);
      return true;
    });
    for (const b of f.bindings.characterBindings) {
      b.characterId = scope(b.characterId);
      b.defaults.userIdentityId = user.id;
      b.defaults.worldBookIds = [...new Set([...f.bindings.globalDefaults.worldBookIds, ...b.defaults.worldBookIds]
        .map((k) => books.get(k)).filter(Boolean))];
      out.bindings.characterBindings.push(b);
    }
    for (const c of f.characters) if (repeated.has(c.id)) c.name += "（" + label + "）";
    for (const s of f.sessions) {
      s.contactId = scope(s.contactId);
      s.lastMessageId = scope(s.lastMessageId);
      if (s.isGroup) {
        s.groupName += "（" + label + "）";
        s.participantIds = s.participantIds.map(scope);
        if (s.groupOwnerId !== "self") s.groupOwnerId = scope(s.groupOwnerId);
        s.groupAdminIds = s.groupAdminIds.map((k) => k === "self" ? k : scope(k));
        s.groupMutes = Object.fromEntries(Object.entries(s.groupMutes).map(([k,v]) => [k === "self" ? k : scope(k),v]));
      }
    }
    for (const m of f.messages) {
      if (m.senderCharacterId) m.senderCharacterId = scope(m.senderCharacterId);
      if (m.mediaData?.quoteMessageId) m.mediaData.quoteMessageId = scope(m.mediaData.quoteMessageId);
    }
    for (const s of f.stories) s.lastMessageId = scope(s.lastMessageId);
    const remapAuthor = (r) => { if (r.authorType === "character") r.authorId = scope(r.authorId); };
    for (const p of f.posts) {
      p.userIdentityId = user.id;
      remapAuthor(p);
      p.visibility = p.visibility.map(scope);
      p.likes.forEach(remapAuthor);
    }
    for (const c of f.comments) {
      remapAuthor(c);
      c.postId = scope(c.postId);
      c.replyToCommentId = scope(c.replyToCommentId);
    }
    for (const table of ["users", "books", "characters", "contacts", "sessions", "messages", "memories",
      "stories", "lines", "posts", "comments"]) {
      const dest = (out[table] ??= []);
      for (const row of f[table]) {
        if (table !== "users" && table !== "books") row.id = scope(row.id);
        if (row.characterId) row.characterId = scope(row.characterId);
        if (row.sessionId) row.sessionId = scope(row.sessionId);
        dest.push(row);
      }
    }
  }
  return out;
}
