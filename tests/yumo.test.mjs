import { test } from "node:test";
import assert from "node:assert/strict";
import { gzipSync, gunzipSync } from "node:zlib";
import { targets, apps } from "../transfer.mjs";
import { handle } from "../netlify/functions/feedback.mjs";
globalThis.self = globalThis;
await import("../worker.js");
const photo =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+kv9sAAAAASUVORK5CYII=";
const seed = {
  characters: [
    { id: "a", name: "甲", systemPrompt: "人设", memories: [] },
    { id: "b", name: "乙", memories: [] },
  ],
  userProfile: { name: "我" },
  messages: [
    { id: 1, charId: "a", role: "user", content: "你好", type: "text", timestamp: 1700000000000 },
    { id: 2, charId: "a", role: "assistant", type: "image", timestamp: 1700000000001, content: photo },
  ],
  apiConfig: { apiKey: "SYNTHETIC_SECRET", baseUrl: "https://example.invalid/v1", model: "test" },
};
const input = new Blob([JSON.stringify(seed)]);
async function run(data) {
  let r;
  globalThis.postMessage = (result) => {
    if (result.type !== "progress") r = result;
  };
  await self.onmessage({ data });
  assert.equal(r.type, data.action || "done", r.message);
  return r;
}
const fileOf = (r) => new Blob([r.buffer]);
const files = { sully: input };
files.float = fileOf(await run({ from: "sully", to: "float", file: input }));
for (const to of ["link", "ephone", "nuo"])
  files[to] = fileOf(await run({ from: "float", to, file: files.float }));
for (const from of Object.keys(apps))
  for (const to of targets(from)) {
    test(from + " → " + to + " including photo", async () => {
      const result = await run({ from, to, file: files[from] });
      const file = fileOf(result);
      const scan = await run({ action: "scan", file });
      assert.equal(scan.from, to);
      assert.equal(scan.counts.characters, 2);
      assert.equal(scan.counts.messages, 2);
      assert.equal(scan.counts.apis, 0);
      const back = await run({ from: to, to: from, file });
      assert.match(back.report.join("\n"), /本地 1 · 外链 0/);
    });
  }
test("only eligible routes", () => {
  assert.deepEqual(targets("ephone"), ["float", "nuo"]);
  assert.equal(Object.keys(apps).flatMap(targets).length, 16);
});
test("light mode and explicit module/key policy", async () => {
  for (const keyMode of ["none", "blank", "full"]) {
    const r = await run({ file: input, to: "nuo", options: { light: true, keyMode, actors: ["a"] } });
    const txt = gunzipSync(new Uint8Array(r.buffer)).toString();
    assert.equal(txt.includes("SYNTHETIC_SECRET"), keyMode === "full");
    assert.equal(txt.includes("example.invalid"), keyMode !== "none");
    assert(!txt.includes("base64"));
    assert.equal(r.counts.characters, 1);
  }
  const r = await run({ file: input, to: "float", options: { modules: [] } });
  assert.equal(r.counts.messages, 0);
});
test("gzip stickerStore joins hash → dataRef → imageStore", async () => {
  const d = JSON.parse(gunzipSync(new Uint8Array(await files.nuo.arrayBuffer())));
  const db = d.data.structuredDB;
  db.stickerStore = [{ hash: "abc", dataRef: db.messages[1].imageRef }];
  delete db.messages[1].imageRef;
  db.messages[1].stickerRef = "abc";
  const r = await run({ to: "float", file: new Blob([gzipSync(JSON.stringify(d))]) });
  assert.match(r.report.join("\n"), /本地 1 · 外链 0/);
});
test("Word keys require opt-in", async () => {
  for (const full of [false, true]) {
    let response;
    globalThis.postMessage = (r) => (response = r);
    await self.onmessage({ data: { docx: "write", rows: [{ name: "A & B", apiKey: "SECRET" }], full } });
    await self.onmessage({ data: { docx: "read", file: new Blob([response.value]) } });
    assert.match(response.value, /A &amp; B/);
    assert.equal(response.value.includes("SECRET"), full);
  }
});
test("feedback with in-memory store, never post a real request", async () => {
  const rows = new Map(),
    secret = "x".repeat(32);
  const store = {
    setJSON: (k, v) => rows.set(k, v),
    get: (k) => rows.get(k),
    list: () => ({ blobs: [...rows.keys()].map((key) => ({ key })) }),
    delete: (k) => rows.delete(k),
  };
  const call = (method, body, auth = false, id = "") =>
    handle(
      new Request("https://example.invalid/?id=" + id, {
        method,
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json", Authorization: auth ? "Bearer " + secret : "" },
      }),
      store,
      secret,
    );
  assert.equal((await call("GET")).status, 403);
  assert.equal((await call("POST", { type: "问题反馈", text: "https://example.invalid" })).status, 400);
  assert.equal((await call("POST", { type: "功能许愿", text: "示例" })).status, 201);
  const [{ id }] = await (await call("GET", undefined, true)).json();
  assert.equal((await call("DELETE", undefined, false, id)).status, 403);
  await call("PATCH", { state: "已采纳", note: "ok" }, true, id);
  assert.equal(rows.get(id).state, "已采纳");
  await call("DELETE", undefined, true, id);
  assert.equal(rows.size, 0);
});
test("model presets survive each route with independent keys", async () => {
  const apiPresets = ["One", "Two"].map((name, i) => ({
    name,
    id: "k" + i,
    config: { ...seed.apiConfig, apiKey: "EXAMPLE_" + i },
  }));
  const file = new Blob([JSON.stringify({ ...seed, apiPresets, apiConfig: apiPresets[0].config })]);
  const options = { keyMode: "full" };
  const original = fileOf(await run({ file, to: "float", options }));
  for (const to of targets("float")) {
    const result = fileOf(await run({ file: original, to, options }));
    const { apis } = await run({ file: result, action: "extract" });
    assert.deepEqual(
      apis.map((a) => [a.name, a.apiKey]),
      [
        ["One", "EXAMPLE_0"],
        ["Two", "EXAMPLE_1"],
      ],
      to,
    );
  }
});
