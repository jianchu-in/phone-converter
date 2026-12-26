import { getStore } from "@netlify/blobs";
import { randomUUID, timingSafeEqual } from "node:crypto";
const reply = (value, status = 200) =>
  Response.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
const ok = (str, max) => typeof str === "string" && str.length <= max;
const idPattern = /^record\/\d{13}-[a-f0-9-]{36}$/;
export async function handle(request, store, secret) {
  const { method, headers } = request;
  if (method === "POST") {
    if (!headers.get("content-type")?.startsWith("application/json")) return reply({}, 415);
    const { type, text, contact = "", image = "" } = await request.json();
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
      id = "record/" + at + "-" + randomUUID();
    await store.setJSON(id, { id, at, type, text, contact, image, state: "待查看", note: "" });
    return reply({ ok: true }, 201);
  }
  const token = Buffer.from(headers.get("authorization") || ""),
    expected = Buffer.from("Bearer " + secret);
  if (!secret || secret.length < 24 || token.length !== expected.length || !timingSafeEqual(token, expected))
    return reply({}, 403);
  const id = new URL(request.url).searchParams.get("id");
  if (method === "GET" && !id) {
    const { blobs } = await store.list({ prefix: "record/" });
    const list = [];
    for (let i = 0; i < blobs.length; i += 10)
      await Promise.all(
        blobs.slice(i, i + 10).map(async (b) => {
          const item = await store.get(b.key, { type: "json" });
          if (item) list.push({ ...item, image: !!item.image });
        }),
      );
    return reply(list.sort((a, b) => b.at - a.at));
  }
  if (!idPattern.test(id || "")) return reply({}, 400);
  if (method === "DELETE") {
    await store.delete(id);
    return reply({ ok: true });
  }
  const item = await store.get(id, { type: "json" });
  if (!item) return reply({}, 404);
  if (method === "GET") return reply(item);
  if (method !== "PATCH") return reply({}, 405);
  const { state, note } = await request.json();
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
