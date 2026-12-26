import { $, esc, opt, close, modal, copy, download, localTask } from "./ui.js";
import { parseTables } from "./word.mjs?v=20";
const keyName = "yumo.vault",
  enc = new TextEncoder(),
  dec = new TextDecoder();
const providers = {
  模型: ["OpenAI", "Anthropic", "Gemini"],
  图像: ["OpenAI", "Gemini", "NovelAI", "SiliconFlow", "即梦"],
  语音: ["MiniMax", "Fish Audio", "ElevenLabs", "火山引擎", "Azure"],
};
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(b) {
  const data = new Uint8Array(b);
  let out = "";
  for (let i = 0; i < data.length; i += 8192) out += String.fromCharCode(...data.subarray(i, i + 8192));
  return btoa(out);
}
let items = [],
  key,
  salt,
  revision,
  timer,
  cat = "模型";
const store = () => localStorage.getItem(keyName);
async function save(rows) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(JSON.stringify(rows)),
  );
  if (store() !== revision) throw Error("其他窗口已更新，请锁定后重新打开");
  const value = JSON.stringify({ salt, iv: b64(iv), data: b64(encrypted) });
  localStorage.setItem(keyName, value);
  revision = value;
  items = rows;
}
function lock() {
  clearTimeout(timer);
  key = salt = revision = null;
  items = [];
  const d = $("dialog");
  if (d.open && d.querySelector("#apiList,#editor,#chooseRows,#import,#ask")) {
    close();
    $("#body").replaceChildren();
  }
}
export function openVault(done = library) {
  try {
    if (key && store() === revision) return done(items);
  } catch {}
  if (!crypto.subtle) return modal("API 库", "请通过 HTTPS 打开网站。");
  const exists = !!store();
  modal(
    exists ? "解锁 API 库" : "设置独立密码",
    `<p>仅保存在当前浏览器，10 分钟后自动锁定。清除站点数据或忘记密码将无法恢复，请妥善备份。</p><form id="unlock"><input type="password" id="pwd" required minlength="8" autocomplete="${exists ? "current-password" : "new-password"}" placeholder="至少 8 位密码">${exists ? "" : '<input type="password" required id="confirmPwd" placeholder="再次输入密码">'}<button class="primary">${exists ? "解锁" : "创建本地 API 库"}</button></form>`,
  );
  $("#unlock").onsubmit = async (e) => {
    e.preventDefault();
    const password = $("#pwd").value;
    if (!exists && password !== $("#confirmPwd").value) return alert("两次密码不一致");
    const form = e.target;
    try {
      revision = store();
      const vault = JSON.parse(revision);
      salt = vault?.salt || b64(crypto.getRandomValues(new Uint8Array(16)));
      const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
      const derived = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: bytes(salt), iterations: 600000, hash: "SHA-256" },
        base,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"],
      );
      const records = vault
        ? JSON.parse(
            dec.decode(
              await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: bytes(vault.iv) },
                derived,
                bytes(vault.data),
              ),
            ),
          )
        : [];
      if (!form.isConnected || !$("dialog").open) return;
      key = derived;
      items = records;
      if (!vault) await save([]);
      clearTimeout(timer);
      timer = setTimeout(lock, 600000);
      done(items);
    } catch {
      key = null;
      alert("无法解锁，请检查密码或本地存储空间");
    }
  };
}
function library() {
  modal(
    "我的 API 库",
    `<div class="tabs">${Object.keys(providers)
      .map((c) => `<button class="${cat === c ? "on" : ""}" data-cat="${c}">${c} API</button>`)
      .join(
        "",
      )}</div><input type="search" id="query" placeholder="搜索方案、分组、厂商、模型"><div class="actions"><button id="new">＋ 新增</button><button id="load">导入 Word</button><button id="extract">从备份提取</button><button id="saveWord">批量导出</button><button id="lock">锁定</button></div><div id="apiList"></div>`,
  );
  for (const b of document.querySelectorAll("[data-cat]"))
    b.onclick = () => {
      cat = b.dataset.cat;
      library();
    };
  $("#lock").onclick = lock;
  $("#new").onclick = () => edit({ category: cat });
  $("#load").onclick = () => importPage(false);
  $("#extract").onclick = () => importPage(true);
  $("#saveWord").onclick = exportPage;
  $("#query").oninput = render;
  render();
}
function render() {
  const q = $("#query").value.toLowerCase();
  const shown = items
    .filter(
      (a) =>
        a.category === cat &&
        [a.name, a.provider, a.defaultModel, a.group].join(" ").toLowerCase().includes(q),
    )
    .sort((a, b) => Number(!!b.star) - Number(!!a.star));
  $("#apiList").innerHTML =
    shown
      .map(
        (a, i) =>
          `<div class="entry"><b>${a.star ? "★ " : ""}${esc(a.name)}</b><p>${esc([a.provider, a.defaultModel, a.group].filter(Boolean).join(" · "))}</p><p>${esc(a.baseUrl)}</p><span>${a.apiKey ? "••••••••" : "未填写密钥"}</span><div class="actions">${["显示", "复制地址", "复制密钥", "复制模型", "复制配置", "编辑"].map((v, n) => `<button data-id="${i}" data-do="${n}">${v}</button>`).join("")}</div></div>`,
      )
      .join("") || "<p>没有匹配的预设。</p>";
  $("#apiList").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const a = shown[b.dataset.id],
      i = Number(b.dataset.do);
    if (i === 0) {
      const show = b.textContent === "显示";
      b.textContent = show ? "隐藏" : "显示";
      b.closest(".entry").querySelector("span").textContent = show ? a.apiKey : "••••••••";
    } else if (i === 5) edit(a);
    else
      copy(
        [
          null,
          a.baseUrl,
          a.apiKey,
          a.defaultModel,
          JSON.stringify({ baseUrl: a.baseUrl, apiKey: a.apiKey, model: a.defaultModel, voice: a.voice }),
        ][i] || "",
      );
  };
}
const fields = {
  name: "预设名称",
  provider: "厂商（可自定义）",
  baseUrl: "API 地址",
  apiKey: "API 密钥",
  defaultModel: "模型",
  voice: "音色 ID",
  group: "自定义分组",
  note: "备注",
};
function edit(a) {
  modal(
    a.id ? "编辑预设" : "新增预设",
    `<form id="editor"><p>${cat} API</p><datalist id="providers">${providers[cat].map((v) => opt(v)).join("")}</datalist>${Object.entries(
      fields,
    )
      .filter(([k]) => cat === "语音" || k !== "voice")
      .map(
        ([k, t]) =>
          `<label>${t}<input name="${k}" type="${k === "apiKey" ? "password" : "text"}" value="${esc(a[k])}" ${k === "name" ? "required" : k === "provider" ? 'list="providers"' : ""} autocomplete="off"></label>`,
      )
      .join(
        "",
      )}<label><input type="checkbox" name="star" ${a.star ? "checked" : ""}>收藏置顶</label><button class="primary">保存预设</button></form><div class="actions"><button id="back">返回</button>${a.id ? '<button class="danger" id="delete">删除预设</button>' : ""}</div>`,
  );
  $("#back").onclick = library;
  $("#editor").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const row = { ...data, star: !!data.star, category: cat, id: a.id || crypto.randomUUID() };
    try {
      await save(a.id ? items.map((b) => (b === a ? row : b)) : [...items, row]);
      library();
    } catch (err) {
      alert(err.message);
    }
  };
  if (a.id)
    $("#delete").onclick = async () => {
      if (confirm("删除这条预设？")) {
        await save(items.filter((b) => b !== a));
        library();
      }
    };
}
const selectRows = (rows) =>
  '<label><input type="checkbox" checked id="all">全选</label>' +
  rows
    .map(
      (r, i) =>
        `<label><input type="checkbox" checked data-index="${i}">${esc(r.category)} · ${esc(r.name)}　${esc(r.defaultModel)}</label>`,
    )
    .join("");
const selected = (rows) =>
  [...document.querySelectorAll("[data-index]:checked")].map((b) => rows[b.dataset.index]);
function all() {
  $("#all").onchange = (e) =>
    document.querySelectorAll("[data-index]").forEach((b) => (b.checked = e.target.checked));
}
function exportPage() {
  modal(
    "Word 批量导出",
    `<p>默认不含密钥。分享前请检查地址和备注等字段。</p><label><input type="checkbox" id="secret">完整导出（含明文密钥）</label><select id="category">${["所有分类", ...Object.keys(providers)].map((k) => opt(k)).join("")}</select><div id="chooseRows"></div><button class="primary" id="export">导出 Word</button><div class="actions"><button id="template">空白模板</button><button id="back">返回</button></div>`,
  );
  $("#back").onclick = library;
  let list;
  $("#category").onchange = () => {
    list = items.filter((a) => $("#category").selectedIndex === 0 || a.category === $("#category").value);
    $("#chooseRows").innerHTML = selectRows(list);
    all();
  };
  $("#category").onchange();
  async function generate(template) {
    const full = !template && $("#secret").checked;
    if (full && !confirm("Word 将包含明文密钥。仅用于个人备份，确认继续？")) return;
    const rows = template ? Object.keys(providers).map((category) => ({ category })) : selected(list);
    if (!rows.length) return alert("请选择预设");
    const r = await localTask({ docx: "write", rows, full });
    download(
      new Blob([r.value], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
      template ? "yumo模板.docx" : "yumo预设.docx",
    );
  }
  $("#export").onclick = () => generate(false);
  $("#template").onclick = () => generate(true);
}
function importPage(backup) {
  modal(
    backup ? "从备份提取 API" : "导入 Word",
    `<p>${backup ? "仅提取可识别的配置，不上传文件。" : "选择本工具导出的 docx 或填好的模板。"}</p><input type="file" id="import" accept="${backup ? ".zip,.json,.gz" : ".docx"}"><div id="results"></div><button id="back">返回</button>`,
  );
  $("#back").onclick = library;
  $("#import").onchange = () => read();
  async function read(space) {
    const result = $("#results"),
      file = $("#import").files[0];
    if (!file) return;
    result.textContent = "读取中…";
    try {
      const r = await localTask(backup ? { file, action: "extract", space } : { file, docx: "read" });
      if (!result.isConnected || !key) return;
      if (r.type === "spaces") {
        result.innerHTML = r.names
          .map((name, i) => `<button data-space="${i}">${esc(name)}</button>`)
          .join("");
        result.onclick = (e) => {
          if (e.target.dataset.space) read(Number(e.target.dataset.space));
        };
        return;
      }
      const rows = backup ? r.apis : parseTables(r.value);
      if (!rows.length) throw Error("没有找到可导入的方案");
      result.innerHTML =
        selectRows(rows) +
        '<select id="conflict"><option>同分类同名跳过</option><option>覆盖（空密钥保留原值）</option><option>保留两份</option></select><button class="primary" id="commit">确认导入</button>';
      all();
      $("#commit").onclick = async () => {
        const list = items.slice();
        for (const a of selected(rows)) {
          const i = list.findIndex((b) => b.name === a.name && b.category === a.category);
          const action = $("#conflict").selectedIndex;
          if (i < 0 || action === 2) list.push({ ...a, id: crypto.randomUUID() });
          else if (action === 1)
            list[i] = { ...list[i], ...a, id: list[i].id, apiKey: a.apiKey || list[i].apiKey };
        }
        try {
          await save(list);
          library();
        } catch (e) {
          alert(e.message);
        }
      };
    } catch (e) {
      result.textContent = e.message;
    }
  }
}
