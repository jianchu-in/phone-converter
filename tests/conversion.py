"""Run with python3 tests/conversion.py (Node 22+, no npm install)."""
import hashlib, json, pathlib, subprocess, tempfile, unittest, zipfile

HERE = pathlib.Path(__file__).resolve().parent
NOW = 1700000000000
CHARS = [dict(id=k, name="同名", systemPrompt=k+"设定", memories=[]) for k in ("a","b")]
def pack(path, files):
    with zipfile.ZipFile(path,"w",zipfile.ZIP_DEFLATED) as z:
        for key,data in files.items():
            z.writestr(key,data if isinstance(data,bytes) else json.dumps(data))
    return path

def unpack(path):
    with zipfile.ZipFile(path) as z:
        assert z.testzip() is None
        return {name: json.loads(z.read(name)) for name in z.namelist() if name.endswith(".json")}

def rows(data, db, name):
    return [r["value"] for f,m in data.items() if f.startswith("modules/") for s in m["sources"]
            if s.get("dbName")==db for t in s["stores"] if t["name"]==name for r in t["records"]]

class Move(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir=pathlib.Path(tmp.name)
        self.f=self.dir/"Float.zip"
        self.s=self.dir/"Sully.zip"
        self.j=self.dir/"Legacy.json"

    def run_worker(self,direction,source,target,*args,ok=True):
        p=subprocess.run(["node",HERE/"convert.mjs",direction,source,target,*args],capture_output=True,text=True)
        self.assertEqual(p.returncode,0 if ok else 1,(p.stdout,p.stderr[-500:]))
        result=json.loads(p.stdout)
        if ok: self.assertEqual(result["type"],"done")
        return result

    def history_source(self):
        def table(db, **stores):
            return dict(type="indexeddb", dbName=db, stores=[
                dict(name=k, records=[dict(value=x) for x in v]) for k,v in stores.items()])
        def kv(entries):
            return dict(type="kv", records=[dict(key="ai_phone_"+k, value=json.dumps(v)) for k,v in entries.items()])
        day="2025-03-01T01:00:00Z"
        def line(key, session, summary, **attrs):
            return dict(id=key,sessionId=session,rawContent="原文"+key,role="assistant",createdAt=day,
                        storySummary=summary,**attrs)
        def turn(key, who):
            return dict(id=key, role="assistant", text=key, at=day, speakerName="乙",participantIds=who)
        records={
            "characters":[kv({"characters_v1":CHARS,"api_configs_v1":[dict(apiKey="FAKE_SECRET")]})],
            "memory":[table("ai_phone_memory_db_v1",memories=[
                dict(id="m",characterId="a",type="core",content="核心",createdAt=day),
                dict(id="n",characterId="b",type="long_term",content="乙私有",createdAt=day),
                dict(id="k",characterId="a",content="已删下游",metadata=dict(sourceMemoryIds=["z"]))]),
                kv({"hidden_short_term_memory:a":["story:story::::story_projection_hide"],
                    "memory_source_deletions_v1:a":dict(memoryIds=["z"],sources=[dict(sourceApp="story",id="story_projection_del")])})],
            "creative":[table("AiPhoneStoryDB",sessions=[
                dict(id="main",characterId="a",storyDate="2024-05-20"),
                dict(id="other",characterId="a",branchId="other",mergedIntoMainAt=day),
                dict(id="old",characterId="a",branchId="old",mergedIntoMainAt=day),
                dict(id="group",characterId="a",participantIds=["a","b"]),
                dict(id="private",characterId="b",independentStory=True),
                dict(id="pub",characterId="b",independentStory=True,includedInMemoryAt=day)],
                messages=[line("one","main","摘要一",eventDate="2023-03-11",replyVersions=[dict(storySummary="未选")]),
                    line("src","other","旧稿"),line("copy","main","合并",mergeOrigin=dict(sessionId="other",messageId="src")),
                    line("keep","other","分线"),line("legacy","old","旧合并"),line("team","group","共同"),
                    line("pi","private","不写入"),line("pb","pub","已公开"),
                    line("hide","main","隐藏"),line("del","main","已删除"),line("no","main","")]),
                kv({"facing_meeting_v1:first":dict(id="first",characterId="a",participantIds=["a","b"],
                      turns=[turn("加入前",["a"]),turn("加入后",["a","b"])]),
                    "facing_meeting_v1:gone":dict(id="gone",deletedAt=day,characterId="a",turns=[turn("已移除",["a"])]),
                    "facing_meeting_v1:ind":dict(id="ind",type="independent",characterId="a",turns=[turn("独立",["a"])])})],
            "chat":[table("AiPhoneChatDB",sessions=[dict(id="s",contactId="a")]),
                    kv({"chat_offline_turns:s":[dict(id="turn",summary="线下摘要",createdAt=day,
                        userContent="你好",assistantContent="下午好")]})]}
        files={"manifest.json":dict(format="ai-phone-backup",version=2,modules=[dict(id=k) for k in records])}
        for mod,sources in records.items():
            files[f"modules/{mod}/data.json"]=dict(moduleId=mod,sources=sources)
        pack(self.f,files)

    def test_float_history(self):
        self.history_source()
        report=self.run_worker("floatToSully",self.f,self.s)
        out=unpack(self.s)
        a,b=out["stores/characters.000.json"]
        self.assertEqual(report["counts"]["memories"],9)
        self.assertEqual(report["counts"]["messages"],0)
        self.assertEqual([m["summary"] for m in a["memories"]],["核心","摘要一","合并","分线","共同","线下摘要"])
        self.assertEqual([m["summary"] for m in b["memories"]],["乙私有","共同","已公开"])
        self.assertEqual(a["memories"][1]["date"],"2023-03-11")
        self.assertEqual(a["memories"][2]["date"],"2024-05-20")
        nodes={n["id"]:n for n in out["stores/memoryNodes.000.json"]}
        self.assertEqual(len(nodes),9)
        for c in a,b:
            self.assertFalse(c.get("memoryPalaceEnabled"))
            for m in c["memories"]:
                n=nodes[m["palaceMemoryId"]]
                self.assertEqual((n["charId"],n["content"],n["embedded"]),(c["id"],m["summary"],False))
        msgs=out["stores/messages.000.json"]
        dates=[m for m in msgs if m["metadata"]["source"]=="date"]
        self.assertEqual(len(dates),5)
        self.assertTrue(all(m["metadata"]["dateEncounterId"] for m in dates))
        self.assertEqual([m["content"] for m in dates if m["charId"]=="b"],["【乙】\n加入后"])
        self.assertEqual(sum(m["metadata"]["source"]=="story_theater" for m in msgs),12)
        self.assertNotIn("已移除",str(out))
        self.run_worker("sullyToFloat",self.s,self.f)
        self.assertEqual(len(rows(unpack(self.f),"ai_phone_memory_db_v1","memories")),9)

    def test_history_options(self):
        self.history_source()
        def convert(**opts):
            self.run_worker("floatToSully",self.f,self.s,"0",json.dumps(opts))
            return unpack(self.s)
        out=convert(modules=["memory"],actors=["a"],memoryMode="traditional")
        self.assertNotIn("stores/memoryNodes.000.json",out)
        self.assertNotIn("stores/messages.000.json",out)
        self.assertEqual([m["summary"] for m in out["stores/characters.000.json"][0]["memories"]],
                         ["核心","摘要一","合并","分线","线下摘要"])
        out=convert(storyDates=True)
        copies=[m for m in out["stores/messages.000.json"]
                if m["metadata"].get("dateEncounterId","").startswith("float_story_")]
        self.assertCountEqual([m["content"] for m in copies],["原文one","原文copy","原文keep","原文team","原文team","原文no"])
        out=convert(modules=["story"])
        self.assertNotIn("stores/memoryNodes.000.json",out)
        self.assertTrue(all(not c["memories"] for c in out["stores/characters.000.json"]))
        for mode,count in [("palace",6),("summaries",4)]:
            self.run_worker("floatToSully",self.f,self.j,"0",json.dumps(dict(memoryMode=mode,palaceActor="a",keyMode="full")))
            result=json.loads(self.j.read_text())
            self.assertEqual(result["type"],"sully_memory_palace_export")
            self.assertFalse(result["includeVectors"])
            self.assertEqual(len(result["characters"]),1)
            c=result["characters"][0]
            self.assertEqual(c["counts"]["nodes"],count)
            self.assertEqual(len(c["nodes"]),count)
            self.assertTrue(all(n["charId"]=="a" for n in c["nodes"]))
            for forbidden in ["乙私有","未选","FAKE_SECRET","原文","已公开"]:
                self.assertNotIn(forbidden,str(result))
        self.run_worker("floatToSully",self.f,self.j,"0",'{"memoryMode":"palace"}',ok=False)

    def test_round_trip(self):
        image=b"test image"*300
        sha=hashlib.sha256(image).hexdigest()
        wb=dict(id="book",title="街道",category="地点",key=["公园"],constant=False,content="河边")
        feed=dict(posts=[dict(id="p",authorId="a",authorName="同名",text="动态",createdAt=NOW,audienceIds=["b"],
              comments=[dict(id="c",authorId="user",text="留言",createdAt=NOW)])])
        chars=[dict(CHARS[0],avatar="blobref:abc",mountedWorldbooks=[wb],dialogueApi={"apiKey":"NEVER_EXPORT"},
                  memories=[dict(id="m",date="2025-03-01",summary="海边",palaceMemoryId="n")]),CHARS[1]]
        msgs=[dict(id=i+1,timestamp=NOW+i,type="text",charId="a",role="user",content=str(i)) for i in range(2060)]
        msgs.extend([dict(id=2061,timestamp=NOW+2061,type="image",charId="b",groupId="g",role="assistant",content="blobref:abc"),
                     dict(id=2062,timestamp=NOW+2062,type="text",charId="story-theater:t",role="assistant",content="分线")])
        tables=dict(characters=chars,messages=msgs,worldbooks=[wb],groups=[dict(id="g",members=["a","b"],name="朋友")],
                    memoryNodes=[dict(id="n",charId="a",content="海边"),dict(id="n2",charId="b",content="独立记忆")],
                    storyTheaters=[dict(id="t",title="冬天",characterIds=["a","b"])])
        stores={k:dict(parts=1,count=len(v)) for k,v in tables.items()}
        pack(self.s,{"metadata.json":dict(userProfile=dict(name="我",bio="人设"),friendFeed=feed,apiConfig={"apiKey":"NEVER_EXPORT"}),
            "manifest.json":dict(formatVersion=3,stores=stores),"blobs/index.json":[dict(id="abc",type="image/png",size=len(image))],
            "blobs/abc":image,**{"stores/"+k+".000.json":v for k,v in tables.items()}})
        self.run_worker("sullyToFloat",self.s,self.f)
        data=unpack(self.f)
        self.assertNotIn("NEVER_EXPORT",str(data))
        self.assertEqual(zipfile.ZipFile(self.f).read("media/"+sha+".bin"),image)
        chat=rows(data,"AiPhoneChatDB","messages")
        self.assertEqual(len(chat),2061)
        self.assertEqual(chat[-1]["senderCharacterId"],"b")
        self.assertNotEqual(chat[-1]["sessionId"],chat[0]["sessionId"])
        self.assertEqual(len(rows(data,"ai_phone_memory_db_v1","memories")),2)
        self.assertEqual(rows(data,"AiPhoneStoryDB","messages")[0]["rawContent"],"分线")
        self.run_worker("floatToSully",self.f,self.s)
        result=unpack(self.s)
        self.assertNotIn("NEVER_EXPORT",str(result))
        self.assertEqual(result["manifest.json"]["stores"]["messages"],dict(parts=2,count=2062))
        self.assertEqual(result["metadata.json"]["friendFeed"]["posts"][0]["comments"][0]["text"],"留言")
        a,b=result["stores/characters.000.json"]
        self.assertEqual(a["mountedWorldbooks"][0]["key"],["公园"])
        self.assertEqual(b["mountedWorldbooks"],[])
        self.assertEqual(b["memories"][0]["summary"],"独立记忆")
        last=result["stores/messages.001.json"]
        self.assertEqual(last[-2]["charId"],"b")
        self.assertEqual(last[-2]["content"],a["avatar"])
        self.assertEqual(zipfile.ZipFile(self.s).read(a["avatar"]),image)
        self.assertEqual(last[-1]["charId"],"story-theater:"+result["stores/storyTheaters.000.json"][0]["id"])

    def test_float_combined_image_and_account(self):
        pic=b"original image"
        digest=hashlib.sha256(pic).hexdigest()
        def table(db, **stores):
            return dict(type="indexeddb",dbName=db,stores=[dict(name=k,records=[dict(value=x) for x in v]) for k,v in stores.items()])
        sessions=[dict(id="a",contactId="a"),dict(id="s",contactId="a",chatAccountId="other")]
        msgs=[dict(id="p",role="assistant",sessionId="a",mediaType="image",mediaUrl="media-store://cache"),
              dict(id="q",role="user",sessionId="s",content="other account")]
        cache=dict(id="cache",mediaCategory="image",blob=dict(__aiPhoneMediaRef=True,ref="empty",mimeType="image/png"))
        binding=dict(module="chat",target=dict(type="idb",db="AiPhoneChatDB",store="messages",key="p"),path=["mediaUrl"])
        mod=dict(moduleId="chat",sources=[table("AiPhoneChatDB",sessions=sessions,messages=msgs),table("AiPhoneMediaCacheDB",entries=[cache])])
        char=dict(moduleId="characters",sources=[dict(type="kv",records=[dict(key="ai_phone_characters_v1",value=json.dumps([dict(id="a",name="甲",persona="测试")]))])])
        files={"manifest.json":dict(format="ai-phone-backup",version=2,modules=[dict(id="characters",records=1),dict(id="chat",records=5)]),
               "modules/characters/000.json":char,"modules/chat/000.json":mod,"media/empty.bin":b"",
               "image-manifest.json":dict(images=[dict(hash=digest,mimeType="image/png",bindings=[binding])]),"media/"+digest+".bin":pic}
        pack(self.f,files)
        self.assertEqual(len(self.run_worker("floatToSully",self.f,self.s,ok=False)["names"]),2)
        self.run_worker("floatToSully",self.f,self.s,"0")
        data=unpack(self.s)
        self.assertNotIn("other account",str(data))
        path=data["stores/messages.000.json"][0]["content"]
        self.assertEqual(zipfile.ZipFile(self.s).read(path),pic)
        files["media/"+digest+".bin"]=b"bad bytes"
        pack(self.f,files)
        report=self.run_worker("floatToSully",self.f,self.s,"0")["report"]
        self.assertIn("缺图 1",str(report))
        mod["sources"].pop()
        pack(self.f,files)
        self.run_worker("floatToSully",self.f,self.s,ok=False)

    def test_spaces(self):
        spaces=[dict(id=c["id"],name=c["id"],stores={"characters":["spaces/"+c["id"]+"/characters.0.json"]}) for c in CHARS]
        pack(self.s,{"user-spaces.json":dict(format="sully-user-spaces",version=2,mode="full",spaces=spaces),
            **{row["stores"]["characters"][0]:[c] for row,c in zip(spaces,CHARS)}})
        self.assertEqual(self.run_worker("sullyToFloat",self.s,self.f,ok=False)["names"],["a","b"])
        self.run_worker("sullyToFloat",self.s,self.f,"1")
        self.assertEqual([c["id"] for c in rows(unpack(self.f),"AiPhoneChatDB","contacts")],["b"])

    def test_errors_and_legacy(self):
        self.j.write_text(json.dumps(dict(characters=CHARS)))
        self.run_worker("sullyToFloat",self.j,self.f)
        for fmt in [1,2]:
            data=unpack(self.f)
            data["manifest.json"]["version"]=fmt
            pack(self.f,data)
            self.run_worker("floatToSully",self.f,self.s)
        self.run_worker("sullyToFloat",self.f,self.s,ok=False)
        self.run_worker("floatToSully",self.s,self.f,ok=False)
        for fmt in [2,3]:
            pack(self.s,{"manifest.json":dict(formatVersion=fmt,stores={"characters":dict(parts=1,count=2)}),"metadata.json":{}})
            self.run_worker("sullyToFloat",self.s,self.f,ok=False)
        pack(self.s,{"data.json":dict(characters=CHARS,collaborationBackupMode="media_only")})
        self.run_worker("sullyToFloat",self.s,self.f,ok=False)
        pack(self.s,{"data.json":dict(characters=CHARS)})
        self.run_worker("sullyToFloat",self.s,self.f)
        gz=self.dir/"old.gz"
        self.run_worker("toNuojiji",self.f,gz)
        self.run_worker("toFloat",gz,self.f)
        self.j.write_text(json.dumps(dict(chats=[dict(id=1,name="旧",history=[])])))
        self.run_worker("ephoneToFloat",self.j,self.f)

if __name__=="__main__": unittest.main()
