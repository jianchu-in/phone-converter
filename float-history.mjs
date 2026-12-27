// Float stores narrative summaries on the active reply, separately from its memory DB.
const list = (v) => (Array.isArray(v) ? v : []);
const text = (v) => (typeof v === "string" ? v.trim() : "");
const unique = (ids) => [...new Set(ids.filter(Boolean).map(String))];
const cast = (s) => unique(list(s.participantIds).length ? s.participantIds : [s.characterId]);
const timelineKey = (e) =>
  [e.sourceApp, e.sourceDetail, e.sessionId, e.groupSessionId, e.customAppId, e.id].join(":");
const eventKey = (e) => JSON.stringify([e.sourceApp, e.id]);
const storyKey = (s, m) => JSON.stringify([s, m]);
export const historyKey = (key) =>
  /^ai_phone_(facing_meeting_v1|memory_source_deletions_v1|hidden_short_term_memory|manual_short_term_memory|chat_offline_migrated_summaries):/.test(
    key,
  );

function exclusions(kv, id, memories) {
  const deleted = kv.get("ai_phone_memory_source_deletions_v1:" + id);
  const sources = list(deleted?.sources);
  const hidden = new Set(list(kv.get("ai_phone_hidden_short_term_memory:" + id)));
  const events = new Set(sources.map(eventKey));
  const removed = new Set(list(deleted?.memoryIds));
  if (removed.size || sources.length) {
    const keys = new Set(sources.map(timelineKey)),
      sessions = new Set(sources.map((e) => e.sessionId).filter(Boolean));
    const messages = new Set(sources.map((e) => e.id)),
      children = new Map();
    for (const m of memories) {
      const md = m.metadata,
        refs = list(md?.sourceEntryKeys);
      if (
        refs.some((k) => keys.has(k)) ||
        list(md?.sourceEventKeys).some((k) => events.has(k)) ||
        (!refs.length &&
          (list(md?.sourceSessionIds).some((s) => sessions.has(s)) ||
            list(m.sourceMessageIds).some((k) => messages.has(k))))
      )
        removed.add(m.id);
      for (const parent of list(md?.sourceMemoryIds)) {
        if (!children.has(parent)) children.set(parent, []);
        children.get(parent).push(m.id);
      }
    }
    // Set iteration visits newly added descendants, including chains in reverse storage order.
    for (const key of removed) for (const child of children.get(key) || []) removed.add(child);
  }
  return { removed, blocked: (e) => hidden.has(timelineKey(e)) || events.has(eventKey(e)) };
}

function eventTime(value, day, fallback) {
  const recorded = new Date(value);
  if (!Number.isFinite(+recorded)) recorded.setTime(fallback);
  if (/^\d{4}-\d\d-\d\d$/.test(day)) {
    const d = new Date(day + "T12:00:00");
    if (Number.isFinite(+d))
      return d.setHours(
        recorded.getHours(),
        recorded.getMinutes(),
        recorded.getSeconds(),
        recorded.getMilliseconds(),
      );
  }
  return +recorded;
}
function dayKey(ts) {
  const d = new Date(ts);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function facingLine(turn) {
  const parts = list(turn.segments);
  const join = (type) =>
    parts
      .filter((p) => p.type === type)
      .map((p) => p.text)
      .join("\n");
  const current = parts.length && join("dialogue") === turn.text && join("action") === (turn.action || "");
  const body = current ? parts.map((p) => p.text) : [turn.text, turn.action];
  if (!body.some(text) && turn.reactionName) body.push("（" + turn.reactionName + "）");
  body.push(...list(turn.touches).map((v) => "（" + v + "）"));
  if (!body.some(text)) return "";
  return [turn.speakerName && "【" + turn.speakerName + "】", ...body].filter(Boolean).join("\n");
}

export function floatHistory(f, actor, now, scan = false, copyStory = false) {
  const kv = f.historyKV,
    byActor = new Map(f.characters.map((c) => [String(c.id), []]));
  for (const m of f.memories) byActor.get(String(m.characterId))?.push(m);
  const summaries = [],
    dates = [],
    independent = [],
    guards = new Map(),
    seen = new Set();
  const actorCounts = new Map([...byActor.keys()].map((id) => [id, { total: 0, story: 0 }]));
  const info = {
    story: 0,
    offline: 0,
    merged: 0,
    private: 0,
    missing: 0,
    blocked: 0,
    unmatched: 0,
    dates: 0,
    base: 0,
    hasMemory: f.hasMemory,
  };
  for (const [id, memories] of byActor) {
    guards.set(id, exclusions(kv, id, memories));
  }
  const base = f.memories.filter((m) => {
    const guard = guards.get(String(m.characterId));
    if (!guard || !text(m.content)) {
      info.unmatched++;
      return false;
    }
    if (guard.removed.has(m.id)) {
      info.blocked++;
      return false;
    }
    return true;
  });
  info.base = base.length;
  for (const m of base) actorCounts.get(String(m.characterId)).total++;
  function add(owners, e, content, at, day, scope = owners) {
    if (!text(content)) return;
    const kind = e.sourceApp === "story" ? "story" : "offline";
    for (const characterId of owners) {
      const guard = guards.get(characterId);
      if (!guard) {
        info.unmatched++;
        continue;
      }
      if (guard.blocked(e)) {
        info.blocked++;
        continue;
      }
      const key = JSON.stringify([characterId, timelineKey(e)]);
      if (seen.has(key)) continue;
      seen.add(key);
      info[kind]++;
      actorCounts.get(characterId).total++;
      if (kind === "story") actorCounts.get(characterId).story++;
      if (!scan)
        summaries.push({
          id: timelineKey(e),
          characterId,
          content: text(content),
          createdAt: eventTime(at, day, now),
          kind,
          scope,
        });
    }
  }
  function date(owners, id, role, content, at, scope = owners) {
    if (!text(content) || !["user", "assistant"].includes(role)) return;
    for (const charId of owners) {
      if (!guards.has(charId)) {
        info.unmatched++;
        continue;
      }
      info.dates++;
      if (!scan)
        dates.push({
          scope,
          message: {
            charId,
            role,
            type: "text",
            content,
            timestamp: eventTime(at, null, now),
            metadata: { source: "date", dateEncounterId: id },
          },
        });
    }
  }
  const sessions = new Map(f.stories.map((s) => [s.id, s]));
  const copied = new Set(),
    copiedSessions = new Set();
  for (const { mergeOrigin: o } of f.lines)
    if (o) {
      copied.add(storyKey(o.sessionId, o.messageId));
      copiedSessions.add(o.sessionId);
    }
  for (const m of f.lines) {
    if (m.role !== "assistant" && !(copyStory && m.role === "user")) continue;
    const s = sessions.get(m.sessionId);
    if (!s) {
      info.unmatched++;
      continue;
    }
    if (s.independentStory && !s.includedInMemoryAt) {
      info.private++;
      continue;
    }
    const before =
      s.branchId &&
      s.branchId !== "main" &&
      (s.legacyMergedBefore || (!copiedSessions.has(s.id) && s.mergedIntoMainAt));
    if (copied.has(storyKey(m.sessionId, m.id)) || (before && m.createdAt <= before)) {
      info.merged++;
      continue;
    }
    const owners = cast(s);
    const event = { id: "story_projection_" + m.id, sourceApp: "story", sourceDetail: "story" };
    if (copyStory && !s.independentStory) {
      const visible = owners.filter((id) => !guards.get(id)?.blocked(event));
      date(
        visible,
        "float_story_" + s.id,
        m.role,
        text(m.renderedContent) || text(m.rawContent) || text(m.content),
        m.createdAt,
        owners,
      );
    }
    if (m.role !== "assistant") continue;
    if (!text(m.storySummary)) {
      info.missing++;
      continue;
    }
    add(owners, event, m.storySummary, m.createdAt, m.eventDate ?? s.storyDate);
  }
  for (const id of guards.keys())
    for (const e of list(kv.get("ai_phone_manual_short_term_memory:" + id))) {
      if (e?.sourceApp !== "story" || e.sourceDetail !== "story" || !e.id) continue;
      const s = sessions.get(e.storySessionId);
      if (s && ((s.independentStory && !s.includedInMemoryAt) || !cast(s).includes(id))) continue;
      add([id], e, e.content, e.timestamp, null, s ? cast(s) : [id]);
    }
  for (const s of f.sessions) {
    const owners = s.isGroup ? unique(list(s.participantIds)) : unique([actor(s)]);
    const meta = {
      sourceApp: "chat",
      sourceDetail: "chat_offline",
      sessionId: s.id,
      groupSessionId: s.isGroup ? s.id : undefined,
    };
    for (const t of list(kv.get("ai_phone_chat_offline_turns:" + s.id))) {
      add(owners, { ...meta, id: "chat_offline_projection_" + t.id }, t.summary, t.createdAt);
      for (const role of ["user", "assistant"])
        date(owners, "float_offline_" + s.id, role, t[role + "Content"], t.createdAt);
    }
    for (const e of list(kv.get("ai_phone_chat_offline_migrated_summaries:" + s.id)))
      add(owners, { ...meta, id: e.id }, e.content, e.timestamp);
  }
  for (const [key, s] of kv) {
    if (!key.startsWith("ai_phone_facing_meeting_v1:") || !s?.id || s.deletedAt) continue;
    const owners = cast({ ...s, participantIds: s.participantIds ?? s.mapContext?.participantIds });
    const scope = unique([
      ...owners,
      ...list(s.participantHistoryIds),
      ...list(s.turns).flatMap((t) => list(t.participantIds)),
    ]);
    const id = "float_facing_" + s.id;
    if (s.type === "independent") {
      if (!scan)
        independent.push({
          id,
          characterId: s.characterId,
          participantIds: scope,
          title: s.title || "独立见面",
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
          turns: list(s.turns),
        });
      continue;
    }
    const joined = new Map(list(s.castEvents).flatMap((e) => list(e.characterIds).map((c) => [c, e.at])));
    for (const t of list(s.turns)) {
      const present = list(t.participantIds).length
        ? unique(t.participantIds)
        : owners.filter((c) => !joined.has(c) || t.at >= joined.get(c));
      date(
        present.filter((c) => !guards.get(c)?.blocked({ sourceApp: "facing", id: t.id })),
        id,
        t.role,
        facingLine(t),
        t.at,
        scope,
      );
    }
  }
  if (scan) info.byActor = Object.fromEntries(actorCounts);
  return { base, summaries, dates, independent, info };
}

export function applyHistory(f, h, options, keep, match, notes) {
  const allowed = (ids) => !options.actors || ids.every(match);
  const summaries = h.summaries.filter(
    (m) =>
      allowed(m.scope) &&
      (m.kind === "story" ? options.storyMode !== "offline" : options.storyMode !== "story"),
  );
  f.memories = keep("memory") ? [...h.base, ...summaries].filter((m) => match(m.characterId)) : [];
  f.dateMessages = [];
  if (keep("story") && options.storyMode !== "story") {
    f.dateMessages = h.dates.filter((d) => allowed(d.scope)).map((d) => d.message);
    for (const { turns, ...s } of h.independent)
      if (allowed(s.participantIds)) {
        f.stories.push(s);
        for (const t of turns) {
          const rawContent = facingLine(t);
          if (rawContent) f.lines.push({ sessionId: s.id, role: t.role, rawContent, createdAt: t.at });
        }
      }
  }
  notes.push(historyNote(h.info));
  if (!f.hasMemory)
    notes.push("未识别记忆模块，可能缺长期、核心记忆和隐藏、删除标记。建议连同记忆重新导出。");
}
export function historyNote(i) {
  return (
    "原包按角色计 · 长期及核心 " +
    i.base +
    " · 剧情摘要 " +
    i.story +
    " · 线下摘要 " +
    i.offline +
    " · 见面消息 " +
    i.dates +
    "。\n已排除 · 合并旧条目 " +
    i.merged +
    " · 未纳入记忆的独立剧情回复 " +
    i.private +
    " · 无摘要回复 " +
    i.missing +
    " · 隐藏或删除 " +
    i.blocked +
    " · 无法匹配或空记录 " +
    i.unmatched +
    "。"
  );
}
export function memoryPair(m, now) {
  const charId = String(m.characterId),
    ts = eventTime(m.createdAt, null, now);
  const kind = ["story", "offline"].includes(m.kind) ? m.kind : m.type === "core" ? "core" : "memory";
  const label = { story: "剧情摘要", offline: "线下摘要", core: "核心记忆", memory: "长期记忆" }[kind];
  const id = "float_" + kind + "_" + m.id;
  const fragment = { id, date: dayKey(ts), summary: m.content };
  const node = {
    id: "mn_float_" + encodeURIComponent(JSON.stringify([charId, id])),
    charId,
    content: m.content,
    room: "living_room",
    tags: ["Float", label],
    importance: kind === "core" ? 8 : 5,
    mood: "记录",
    embedded: false,
    createdAt: ts,
    lastAccessedAt: ts,
    accessCount: 0,
    eventBoxId: null,
    origin: "system",
  };
  return { fragment, node };
}

export function palaceFile(f, h, options, now) {
  const index = f.characters.findIndex((c) => String(c.id) === options.palaceActor);
  if (index < 0) throw Error("请指定一位要补录的角色");
  const c = f.characters[index];
  const items =
    options.memoryMode === "summaries"
      ? h.summaries.filter((m) => m.kind === "story")
      : [...h.base, ...h.summaries];
  const nodes = items
    .filter((m) => String(m.characterId) === options.palaceActor)
    .map((m) => memoryPair(m, now).node);
  if (!nodes.length) throw Error("该角色没有可补录的记忆，请检查 Float 备份是否勾选「记忆」「创作与玩法」。");
  const pack = {
    type: "sully_memory_palace_export",
    version: 1,
    exportedAt: now,
    exportedAtISO: new Date(now).toISOString(),
    includeVectors: false,
    note: "Float 文字记忆",
    characters: [
      {
        charId: options.palaceActor,
        charName: c.name,
        counts: { nodes: nodes.length, eventBoxes: 0, anticipations: 0, vectors: 0 },
        embeddingModels: [],
        nodes,
        eventBoxes: [],
        anticipations: [],
      },
    ],
  };
  const report = [
    "记忆宫殿补录 · 角色序号 " + (index + 1) + " · " + nodes.length + " 条（不含向量）",
    "在对应角色的记忆宫殿 → 导出 / 导入记忆 → 从 SullyOS·糯米机 JSON 导入。只追加到宫殿，不更新神经链接或聊天。重复导入会产生副本。",
  ];
  return {
    type: "done",
    buffer: new TextEncoder().encode(JSON.stringify(pack)).buffer,
    report,
    counts: { memories: nodes.length },
    filename: "palace-" + (index + 1) + "-" + options.memoryMode + "-" + now + ".json",
  };
}
