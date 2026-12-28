import { test } from "node:test";
import assert from "node:assert/strict";
import { handle } from "../netlify/functions/feedback.mjs";

function setup() {
  const data = new Map();
  const secret = "synthetic-admin-key-for-tests";
  let rev = 0;
  const store = {
    get: (key) => data.get(key)?.data,
    getWithMetadata: (key) => data.get(key) ?? null,
    setJSON(key, value, opt = {}) {
      if ((opt.onlyIfNew && data.has(key)) || (opt.onlyIfMatch && data.get(key)?.etag !== opt.onlyIfMatch))
        return { modified: false };
      data.set(key, { data: value, etag: String(++rev) });
      return { modified: true };
    },
    delete: (key) => data.delete(key),
    list: ({ prefix }) => ({ blobs: [...data.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({key})) }),
  };
  function call(method, body, params = "", admin = false) {
    return handle(new Request("https://test.invalid/api/feedback?" + params, {
      method, body: JSON.stringify(body), headers: {
        "Content-Type": "application/json", Authorization: admin ? "Bearer " + secret : "",
      },
    }), store, secret);
  }
  const submit = async (text) => (await call("POST", {
    type: "问题反馈", text, contact: "private-contact", image: "data:image/jpeg;base64,/9j/YWJj",
  })).json();
  const inbox = async (...tickets) => {
    const r = await call("POST", { action: "inbox", tickets });
    assert.equal(r.status, 200);
    assert.match(r.headers.get("Cache-Control"), /no-store/);
    return (await r.json()).messages;
  };
  const list = async () => (await call("GET", undefined, "", true)).json();
  return { store, call, submit, inbox, list };
}

test("private replies use a per-submission receipt and never expose admin data", async () => {
  const { call, submit, inbox, list } = setup();
  const a = await submit("private-A"), b = await submit("private-B");
  assert.notEqual(a.ticket, b.ticket);
  const rows = await list();
  const row = rows.find((v) => v.text === "private-A");
  assert.equal(row.canReply, true);
  assert(!JSON.stringify(rows).includes(a.ticket));
  assert(!Object.hasOwn(row, "mailKey"));
  const params = "id=" + row.id;
  const body = { action: "reply", message: "给甲的回复" };
  assert.equal((await call("PATCH", body, params)).status, 403);
  assert.equal((await call("PATCH", { ...body, message: "  " }, params, true)).status, 400);
  assert.equal((await call("PATCH", body, params, true)).status, 200);
  await call("PATCH", { state: "已采纳", note: "private-note" }, params, true);
  assert.deepEqual(await inbox(b.ticket), []);
  assert.deepEqual(await inbox(), []);
  assert.deepEqual(await inbox("0".repeat(64)), []);
  const messages = await inbox(a.ticket);
  assert.equal(messages[0].text, body.message);
  assert.deepEqual(Object.keys(messages[0]).sort(), ["at","id","submitted","text","type"]);
  assert.doesNotMatch(JSON.stringify(messages), /private|jpeg|已采纳/);
  await call("PATCH", { ...body, message: "补充" }, params, true);
  assert.equal((await inbox(a.ticket, b.ticket, a.ticket)).length, 2);
  assert.equal((await list()).find((v) => v.id === row.id).replies.length, 2);
  assert.equal((await call("DELETE", undefined, params, true)).status, 200);
  assert.deepEqual(await inbox(a.ticket), []);
});

test("broadcasts require admin, are public and can be withdrawn", async () => {
  const { call, submit, inbox } = setup();
  const { ticket } = await submit("private-C");
  const params = "action=notice", body = { message: "更新公告" };
  assert.equal((await call("PATCH", body, params)).status, 403);
  assert.equal((await call("PATCH", { message: "a".repeat(1501) }, params, true)).status, 400);
  assert.equal((await call("PATCH", body, params, true)).status, 200);
  const messages = await inbox();
  assert.deepEqual(messages, await inbox(ticket));
  assert.equal(messages[0].text, body.message);
  assert(!messages[0].submitted);
  assert.equal((await call("PATCH", {remove: messages[0].id}, params, true)).status, 200);
  assert.deepEqual(await inbox(), []);
});

test("older feedback stays manageable and cannot be claimed by another visitor", async () => {
  const { store, call, list } = setup();
  const id = "record/1700000000000-" + "1".repeat(36);
  store.setJSON(id, { id, at: 1700000000000, type: "问题反馈", text: "旧反馈", state: "待查看" });
  assert.equal((await list())[0].canReply, false);
  assert.equal((await call("PATCH", {action:"reply",message:"回复"}, "id=" + id, true)).status, 409);
  for (const tickets of [[id], [null], ["../record"], Array(11).fill("a".repeat(64))])
    assert.equal((await call("POST", { action: "inbox", tickets })).status, 400);
  assert.equal((await call("PATCH", {state:"已完成", note:"旧记录"}, "id=" + id, true)).status, 200);
});

test("concurrent replies avoid stale overwrites", async () => {
  const { call, submit, list } = setup();
  await submit("test");
  const params = "id=" + (await list())[0].id;
  const r = await Promise.all(["one", "two"].map((message) =>
    call("PATCH", { action: "reply", message }, params, true)));
  assert.deepEqual(r.map((v) => v.status).sort(), [200, 409]);
});
