import { getStore } from "@netlify/blobs";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
const reply = (value, status = 200) =>
  Response.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
const ok = (str, max) => typeof str === "string" && str.length <= max;
const idPattern = /^record\/\d{13}-[a-f0-9-]{36}$/;
const ticketPattern = /^[0-9a-f]{64}$/;
const mailbox = (ticket) => "mail/" + createHash("sha256").update(ticket).digest("hex");
const notices = "notices";
const json = { type: "json" };
const read = async (store, key) => (await store.get(key, json)) || [];

// Mailboxes contain only outgoing messages. The ticket never appears in a URL,
// admin export or stored record. Knowing a feedback id does not grant access.
async function inbox(store, tickets) {
  if (!Array.isArray(tickets) || tickets.length > 10 ||
      !tickets.every((t) => typeof t === "string" && ticketPattern.test(t)))
    return reply({}, 400);
  const keys = [notices, ...new Set(tickets.map(mailbox))];
  const messages = await Promise.all(keys.map((k) => read(store, k)));
  return reply({ messages: messages.flat().sort((a, b) => b.at - a.at) });
}

async function editMessages(store, key, body, item) {
  const current = await store.getWithMetadata(key, json);
  let messages = current?.data || [];
  if (body.remove && !item) {
    const remaining = messages.filter((m) => m.id !== body.remove);
    if (remaining.length === messages.length) return reply({}, 404);
    messages = remaining;
  } else {
    if (!ok(body.message, 1500) || !body.message.trim()) return reply({}, 400);
    if (messages.length >= (item ? 50 : 20)) return reply({}, 422);
    const message = { id: randomUUID(), at: Date.now(), text: body.message.trim() };
    if (item) {
      message.type = item.type;
      message.submitted = item.at;
    }
    messages = [message, ...messages];
  }
  const result = await store.setJSON(key, messages,
    current ? { onlyIfMatch: current.etag } : { onlyIfNew: true });
  return result.modified ? reply({ messages }) : reply({}, 409);
}

async function adminView(store, item, image) {
  const { mailKey, ...fields } = item;
  return { ...fields, image: image ? item.image : !!item.image,
    canReply: !!mailKey, replies: mailKey ? await read(store, mailKey) : [] };
}

export async function handle(request, store, secret) {
  const { method, headers } = request;
  let body;
  if (method === "POST" || method === "PATCH") {
    if (!headers.get("content-type")?.startsWith("application/json")) return reply({}, 415);
    body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return reply({}, 400);
  }
  if (method === "POST") {
    if (body.action === "inbox") return inbox(store, body.tickets);
    const { type, text, contact = "", image = "" } = body;
    if (
      !["问题反馈", "功能许愿"].includes(type) ||
      !ok(text, 2500) ||
      !text.trim() ||
      !ok(contact, 120) ||
      /https?:|www\.|sk-[\w-]{12,}/i.test(text + contact)
    )
      return reply({}, 400);
    if (!ok(image, 1400000) || (image && !/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/=]+$/i.test(image)))
      return reply({}, 400);
    const at = Date.now(),
      id = "record/" + at + "-" + randomUUID(),
      ticket = randomBytes(32).toString("hex");
    await store.setJSON(id, { id, at, type, text, contact, image, state: "待查看", note: "", mailKey: mailbox(ticket) });
    return reply({ ok: true, ticket }, 201);
  }
  const token = Buffer.from(headers.get("authorization") || ""),
    expected = Buffer.from("Bearer " + secret);
  if (!secret || secret.length < 24 || token.length !== expected.length || !timingSafeEqual(token, expected))
    return reply({}, 403);
  const params = new URL(request.url).searchParams;
  const id = params.get("id");
  if (method === "PATCH" && !id && params.get("action") === "notice")
    return editMessages(store, notices, body);
  if (method === "GET" && !id) {
    const { blobs } = await store.list({ prefix: "record/" });
    const list = [];
    for (let i = 0; i < blobs.length; i += 10)
      await Promise.all(
        blobs.slice(i, i + 10).map(async (b) => {
          const item = await store.get(b.key, json);
          if (item) list.push(await adminView(store, item, false));
        }),
      );
    return reply(list.sort((a, b) => b.at - a.at));
  }
  if (!idPattern.test(id || "")) return reply({}, 400);
  const item = await store.get(id, json);
  if (!item) return reply({}, 404);
  if (method === "DELETE") {
    if (item.mailKey) await store.delete(item.mailKey);
    await store.delete(id);
    return reply({ ok: true });
  }
  if (method === "GET") return reply(await adminView(store, item, true));
  if (method !== "PATCH") return reply({}, 405);
  if (body.action === "reply") {
    if (!item.mailKey) return reply({}, 409);
    return editMessages(store, item.mailKey, body, item);
  }
  const { state, note } = body;
  if (!["待查看", "处理中", "已采纳", "已完成", "暂不支持"].includes(state) || !ok(note, 1000))
    return reply({}, 400);
  await store.setJSON(id, { ...item, state, note });
  return reply({ ok: true });
}
export default async (request) => {
  try {
    return await handle(
      request,
      getStore({ name: "yumo-feedback", consistency: "strong" }),
      process.env.YUMO_ADMIN_TOKEN,
    );
  } catch {
    return reply({}, 503);
  }
};
export const config = {
  path: "/api/feedback",
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
