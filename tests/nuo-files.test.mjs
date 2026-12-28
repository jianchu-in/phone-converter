import { test } from "node:test";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { readNuoFiles } from "../nuo-files.mjs";
globalThis.self = globalThis;
await import("../worker.js");

async function run(data) {
  let result;
  globalThis.postMessage = (r) => { if (r.type !== "progress") result = r; };
  await self.onmessage({ data });
  return result;
}
const json = (name, value) => new File(["\uFEFF", JSON.stringify(value)], name + ".json");
const characters = [{ id: "a", name: "甲", imageRef: 7 }, { id: "b", name: "乙" }];
const msg = (i) => ({ _id: i, id: i, characterId: i % 2 ? "a" : "b", sender: "me", text: "消息" + i,
  timestamp: 1700000000000 + i, imageRef: 8 });
const avatar = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+kv9sAAAAASUVORK5CYII=";
const context = { options: { light: true }, notes: [], progress() {} };

test("403 out-of-order shards, light mode and Float round trip", async () => {
  const nuoFiles = [
    json("imageStore", [{ id: 7, data: avatar }, { id: 8, data: avatar }]),
    json("characters", characters),
    json("metadata", { version: 5 }),
    ...Array.from({ length: 400 }, (_, i) => json("messages_part" + (400 - i), [msg(400 - i)])),
  ];
  const db = await readNuoFiles(context, nuoFiles);
  assert.deepEqual(db.imageStore, [{ id: 7, data: avatar }]);
  assert.deepEqual(db.messages.map((m) => m.id), Array.from({ length: 400 }, (_, i) => i + 1));
  const scan = await run({ action: "scan", nuoFiles });
  assert.equal(scan.type, "scan");
  assert.match(scan.notes[0], /403 .*未识别 1/);
  assert.equal(scan.counts.messages, 400);
  const result = await run({ from: "nuo", to: "float", nuoFiles, options: { light: true } });
  assert.equal(result.type, "done", result.message);
  const check = await run({ action: "scan", file: new Blob([result.buffer]) });
  assert.equal(check.from, "float");
  assert.deepEqual(check.actors, [["a", "甲"], ["b", "乙"]]);
  assert.equal(check.counts.messages, 400);
});

test("table folders, named records, nested v5 shards and image migration", async () => {
  const file = json("000", characters);
  Object.defineProperty(file, "webkitRelativePath", { value: "backup/characters/000.json" });
  const db = await readNuoFiles(context, [file, json("001", { storeName: "messages", records: [msg(1)] })]);
  assert.deepEqual(db.characters, characters);
  assert.deepEqual(db.messages, [msg(1)]);
  const nuoFiles = [
    json("001", { data: { structuredDB: { characters } } }),
    json("002", { structuredDB: { messages: [msg(1)] } }),
    json("003", { imageStore: [{ id: 8, data: avatar }] }),
  ];
  const result = await run({ nuoFiles, to: "float" });
  assert.equal(result.type, "done", result.message);
  assert.match(result.report.join("\n"), /本地 1 · 外链 0/);
});

test("diagnostics exclude user values, custom keys and filenames", async () => {
  const r = await run({ action: "scan", nuoFiles: [
    json("privateFile", { data: { privateKey: "privateValue", text: "privateText", chunks: 2 } }),
    json("messages", [msg(1)]),
  ] });
  assert.equal(r.type, "error");
  assert.match(r.message, /角色表/);
  assert.match(r.diagnostic, /chunks/);
  assert.doesNotMatch(JSON.stringify(r), /private|消息/);
});

test("stop on conflicting or damaged data", async () => {
  const chars = json("characters", characters);
  for (const [other, pattern] of [
    [chars, /重复/],
    [json("messages", [msg(1), msg(1)]), /重复/],
    [json("messages", [{ ...msg(1), characterId: "absent" }]), /找不到/],
    [json("messages", [{ ...msg(1), userId: "u" }, { ...msg(2), userId: "v" }]), /多个用户/],
    [new File(["{broken"], "messages.json"), /无法读取/],
    [json("data", { userProfile: {}, characters }), /其他应用/],
  ]) {
    const r = await run({ nuoFiles: [chars, other], to: "float" });
    assert.equal(r.type, "error");
    assert.match(r.message, pattern);
  }
});

test("raw v5 JSON and gzip work, arbitrary gzip explains recovery", async () => {
  for (const file of [json("backup", { data: { structuredDB: { characters } } }),
    new Blob([gzipSync(JSON.stringify({ structuredDB: { characters } }))])]) {
    const r = await run({ action: "scan", file });
    assert.equal(r.from, "nuo");
  }
  const r = await run({ action: "scan", file: new Blob([gzipSync(JSON.stringify({ characters }))]) });
  assert.match(r.message, /糯叽机 JSON 恢复/);
});
