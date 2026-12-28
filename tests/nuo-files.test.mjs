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

test("multiple group rows for one account are merged, repeated groups appear once", async () => {
  const g = {id:"g1",name:"第一组",members:["a","b"]};
  const nuoFiles = [
    json("characters", characters),
    json("users", [{ id: 1, uid: "u", name: "甲" }, { id: 1, uid: "u", name: "甲", _rev: 2 }]),
    json("groupChats", [
      {userId:"u",groups:[g]}, {userId:1,groups:[g]}, {userId:"u",id:"g2",name:"第二组",members:["a"]},
    ]),
    json("messages", [{...msg(1), characterId:"g1",userId:"u"}, {...msg(2),groupId:"g2",userId:1}]),
  ];
  const scan = await run({action:"scan",nuoFiles});
  assert.equal(scan.type, "scan");
  assert.equal(scan.counts.groups, 2);
  assert.equal(scan.counts.messages, 2);
  assert.equal(scan.partial, false);
  const result = await run({nuoFiles,to:"float"});
  const check = await run({action:"scan",file:new Blob([result.buffer])});
  assert.equal(check.counts.groups, 2);
  assert.equal(check.counts.messages, 2);
});

test("multiple profiles select one owner, same group and message ids stay separate", async () => {
  const nuoFiles = [
    json("characters", [{...characters[0],userId:1}, {...characters[1],userId:2}, {id:"shared",name:"共享"}]),
    json("users", [{id:1,uid:"secret-A",name:"甲"}, {id:2,uid:"secret-B",name:"乙"}]),
    json("groupChats", [1,2].map((userId) => ({userId,groups:[{id:"g", name:"组"+userId}]}))),
    json("messages", [
      {...msg(1),userId:"secret-A"}, {...msg(1),userId:"secret-B",characterId:"g"},
      {...msg(2),characterId:"shared"},
    ]),
    json("summaryEntries", [1,2].map((userId) => ({userId,summary:"摘要"+userId}))),
    json("userPosts", [{userId:2,note:"仅乙"}]),
    json("imageStore", [{id:7,userId:2,data:"wrong"},{id:7,userId:1,data:"right"}]),
  ];
  const first = await run({action:"scan",nuoFiles});
  assert.equal(first.type,"accounts");
  assert.equal(first.accounts.length,3);
  assert.doesNotMatch(first.diagnostic,/secret|甲|乙/);
  const options = {account:"account:secret-A", light:true};
  const db = await readNuoFiles({...context,options},nuoFiles);
  assert.equal(db.users[0].name,"甲");
  assert.deepEqual(db.characters.map((v) => v.id),["a","shared"]);
  assert.deepEqual(db.imageStore.map((v) => v.data),["right"]);
  assert.equal(db.messages.length,1);
  assert.equal(db.messages[0].userId,"secret-A");
  assert.equal(db.groupChats[0].groups[0].name,"组1");
  assert.equal(db.userPosts.length,0);
  assert.deepEqual(db.summaryEntries.map((v) => v.summary),["摘要1"]);
  const unmarked = await readNuoFiles({...context,options:{account:"account:"}},nuoFiles);
  assert.equal(unmarked.messages.length,1);
  assert.deepEqual(unmarked.users,[]);
  assert.deepEqual(unmarked.groupChats,[]);
  const result = await run({nuoFiles,to:"float",options:{account:"account:secret-B"}});
  assert.equal(result.type,"done",result.message);
  assert.equal(result.counts.messages,1);
  assert.equal(result.counts.groups,1);
});

test("unmatched records require explicit confirmation before partial recovery", async () => {
  const nuoFiles = [json("characters",characters),json("messages",[
    msg(1),msg(1),{...msg(2),sender:null},{...msg(3),characterId:"missing"},
  ])];
  const scan = await run({action:"scan",nuoFiles});
  assert.equal(scan.partial,true);
  assert.equal(scan.counts.messages,1);
  assert.match(scan.diagnostic,/找不到对应会话 1 条，缺少发送方 1 条，重复编号 1 条/);
  assert.equal((await run({nuoFiles,to:"float"})).type,"error");
  const result = await run({nuoFiles,to:"float",options:{allowPartial:true}});
  assert.equal(result.type,"done");
  assert.equal(result.counts.messages,1);
});

test("all identities share a Float ZIP but retain separate characters, groups and memories", async () => {
  const users = [{id:1,uid:"user-a",name:"小一"}, {id:2,uid:"user-b",name:"小二"}];
  const nuoFiles = [
    json("users", users),
    json("characters", [...characters, {id:"c",name:"丙",userId:1}]),
    json("chatSettings", [{userId:2,characterId:"b"}]),
    json("groupChats", users.map((u) => ({userId:u.uid,groups:[{id:"g", members:["a"]}]}))),
    json("messages", users.flatMap((u) => [
      {...msg(1),userId:u.uid},
      {...msg(3),userId:u.id,replyTo:{id:1}},
      {...msg(4),userId:u.uid,groupId:"g",sender:"them",senderCharacterId:"a"},
    ])),
    json("summaryEntries", users.map((u) => ({id:1,userId:u.id,characterId:"a",summary:"记忆"+u.name}))),
    json("tmSessions", users.map((u) => ({_id:1,userId:u.id,characterId:"a"}))),
    json("tmStories", users.map((u) => ({_id:1,userId:u.uid,sessionId:1,role:"user",content:"剧情"+u.name}))),
    json("worldBooks", [{id:1,title:"共享",isGlobal:true,entries:[]}]),
  ];
  const opts = {nuoFiles, to:"float", options:{account:"all", light:true,storyMode:"story"}};
  const scan = await run({...opts,action:"scan"});
  assert.equal(scan.type,"scan",scan.message);
  assert.deepEqual(scan.identitySummary, [
    {name:"小一",roles:["甲","丙"],messages:3,memories:1,groups:1},
    {name:"小二",roles:["甲","乙"],messages:3,memories:1,groups:1},
  ]);
  assert.doesNotMatch(scan.diagnostic,/小一|小二|甲|乙|user-a|user-b/);
  const output = await run(opts);
  assert.equal(output.type,"done",output.message);
  const check = await run({action:"scan",file:new Blob([output.buffer])});
  assert.equal(check.from,"float",check.message);
  for (const [k,v] of Object.entries({characters:4,messages:6,groups:2,memories:2,lines:2,books:1}))
    assert.equal(check.counts[k],v,k);
  assert.equal(new Set(check.actors.map(([k])=>k)).size,4);
});

test("unassigned cards and ambiguous chats never default to the first user", async () => {
  const nuoFiles = [
    json("users", [{id:1,name:"用户甲"},{id:2,name:"用户乙"}]),
    json("characters", characters),
    json("messages", [{...msg(1),userId:1},{...msg(1),userId:2},msg(1),msg(2)]),
  ];
  const scan = (assignments) => run({action:"scan",nuoFiles,options:{account:"all",assignments}});
  const before = await scan([]);
  assert.deepEqual(before.manualRoles,[{id:"b",name:"乙",owner:""}]);
  assert.deepEqual(before.identitySummary.map((s)=>s.messages),[1,1,2]);
  const after = await scan([["b","2"],["a","1"]]);
  assert.deepEqual(after.identitySummary.map((s)=>s.roles),[["甲"],["甲","乙"],["甲"]]);
  assert.deepEqual(after.identitySummary.map((s)=>s.messages),[1,2,1]);
  assert.equal(after.identitySummary[2].name,"待核对");
});

test("context from chatSettings connects untagged messages and memory to one identity",async()=>{
  const nuoFiles = [json("characters",characters), json("users",[{id:"1",name:"甲方"},{id:"2",name:"乙方"}]),
    json("chatSettings",[{userId:1,characterId:"b"},{userId:2,characterId:"a"}]),
    json("messages",[msg(1),msg(2),msg(3)]),json("memory",[{characterId:"a",episodeSummary:"记忆"}])];
  const r = await run({action:"scan",nuoFiles,options:{account:"all"}});
  assert.deepEqual(r.identitySummary.map((v)=>[v.name,v.roles,v.messages,v.memories]),
    [["甲方",["乙"],1,0],["乙方",["甲"],2,1]]);
});

test("one source card serving two identities splits, account-local cards stay distinct", async () => {
  const users = [{id:"u",name:"甲方"}, {id:"v",name:"乙方"}];
  const data = [json("users",users), json("messages",users.map((u)=>({...msg(1),userId:u.id})))];
  const scan = (cards) => run({action:"scan",nuoFiles:[...data,json("characters",cards)],options:{account:"all"}});
  const shared = await scan([{id:"a",name:"同一角色",userId:"u"}]);
  assert.equal(shared.partial,false);
  assert.deepEqual(shared.identitySummary.map((s)=>s.roles),[["同一角色"],["同一角色"]]);
  const distinct = await scan([{id:"a",name:"角色甲",userId:"u"},{id:"a",name:"角色乙",userId:"v"}]);
  assert.equal(distinct.partial,false);
  assert.deepEqual(distinct.identitySummary.map((s)=>s.roles),[["角色甲"],["角色乙"]]);
});
