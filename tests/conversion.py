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
