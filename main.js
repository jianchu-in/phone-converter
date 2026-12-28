import { $, esc, opt, modal, close, about, localTask, entry } from "./ui.js?v=22";
import { apps, targets } from "./transfer.mjs?v=22";
import { guide, assistant, mapping, formats } from "./guide.js?v=23";
import { historyNote } from "./float-history.mjs?v=21";
import { mine } from "./mine.js?v=23";
import { initInbox } from "./inbox.js";
let from = "float",
  to = "sully",
  mode = "normal",
  file,
  scan,
  space = null,
  busy = false;
const input = $("#file"),
  convert = $("#convert"),
  progress = $("progress"),
  status = $("#status");
const controls = "#source,#target,#swap,#file,#options input,#options select,#options button";
const modules = {
  chat: "聊天",
  story: "剧情及线下",
  memory: "记忆",
  books: "世界书",
  social: "朋友圈",
  images: "聊天及动态图片",
};
const checked = (k) => [...document.querySelectorAll("#" + k + " input:checked")].map((c) => c.value);
const checks = (entries) =>
  entries
    .map(([k, name]) => `<label><input type="checkbox" checked value="${esc(k)}">${esc(name)}</label>`)
    .join("");
$("#modules").innerHTML = checks(Object.entries(modules));
function resetResult() {
  for (const a of document.querySelectorAll("#downloads a")) {
    if (a.hasAttribute("href")) URL.revokeObjectURL(a.href);
    a.removeAttribute("href");
  }
  $("#downloads").hidden = true;
  status.textContent = "";
  progress.hidden = true;
}
function setBusy(b) {
  busy = b;
  document.querySelectorAll(controls).forEach((el) => (el.disabled = b));
  convert.disabled = b || !scan;
  progress.hidden = !b;
  progress.value = 0;
}
function fileInfo() {
  const title = $("#title");
  title.textContent = file ? file.name : "选择 " + apps[from] + " 备份";
  $("#hint").textContent = file ? (file.size / 1048576).toFixed(2) + " MB · 重新选择" : formats[from];
}
const isHistory = () => from === "float" && to === "sully";
const isSupplement = () => isHistory() && ["palace", "summaries"].includes($("#memoryMode").value);
function historyOptions() {
  const active = isHistory(),
    single = isSupplement();
  $("#floatSully").hidden = !active;
  $("#fullSettings").hidden = single;
  $("#storyDatesRow").hidden = !active;
  $("#palaceRow").hidden = !single;
  if (!active || !scan?.history) return;
  const h = scan.history;
  $("#historyInfo").textContent =
    historyNote(h) +
    (!h.hasMemory ? " 未识别记忆模块，可能缺少长期、核心记忆及隐藏、删除标记，请连同记忆重新导出。" : "") +
    (!h.story ? " 没有可转的剧情摘要，请确认勾选了「创作与玩法」，且原剧情已有摘要。" : "");
  $("#memoryHint").textContent = single
    ? "仅追加到所选角色的记忆宫殿，含该角色参与的多人摘要，不改神经链接或聊天。请核对角色，重复导入会产生副本。"
    : "自定义时，摘要随「记忆」迁移，正文随「剧情及线下」迁移。" +
      ($("#memoryMode").value === "both"
        ? "宫殿只写文字，需在糯米机手动启用，重建向量可能产生接口费用。"
        : "");
}
function render() {
  if (!targets(from).includes(to)) to = targets(from)[0];
  historyOptions();
  $("#source strong").textContent = apps[from];
  $("#target strong").textContent = apps[to];
  $("#storyRow").hidden = !((from === "nuo" && to === "float") || (from === "float" && to === "nuo"));
  $("#storyMode").innerHTML = (
    from === "nuo"
      ? [
          ["story", "仅剧情"],
          ["offline", "仅线下"],
          ["both", "剧情和线下各一份"],
        ]
      : [
          ["both", "剧情和线下分开迁入"],
          ["story", "仅剧情"],
          ["offline", "仅线下"],
        ]
  )
    .map((v) => opt(...v))
    .join("");
  $("#nuoRecovery").hidden = from !== "nuo";
  $("#forumRow").hidden = from !== "nuo" || to !== "float";
  $("#cleanRow").hidden = ![from, to].some((a) => ["nuo", "ephone"].includes(a));
  fileInfo();
}
function route(a, b) {
  if (busy) return;
  resetResult();
  if (a !== from) {
    input.value = "";
    file = scan = null;
    space = null;
    $("#options").hidden = true;
    $("#spaceRow").hidden = true;
    convert.disabled = true;
  }
  from = a;
  to = b;
  render();
}
function choose(source) {
  const list = source ? Object.keys(apps) : targets(from);
  modal(
    source ? "选择原手机" : "选择新手机",
    list
      .map((k) => entry("pick-" + k, apps[k], source ? formats[k] : "从 " + apps[from] + " 搬到这里"))
      .join("") + entry("other", "没找到你的小手机？", "站外搬家自助"),
  );
  for (const k of list)
    $("#pick-" + k).onclick = () => {
      close();
      source ? route(k, k === to ? from : to) : route(from, k);
    };
  $("#other").onclick = () => guide("other");
}
$("#source").onclick = () => choose(true);
$("#target").onclick = () => choose(false);
$("#swap").onclick = () => route(to, from);
$("#guide").onclick = () => guide();
$("#scope").onclick = () => modal("哪些能搬？", mapping(from, to));
$("#close").onclick = close;
$("footer button").onclick = () => about();
const explain = {
  normal: "迁移双方支持的内容。照片需包含在原始备份中。",
  light:
    "保留文字和头像，排除聊天图片、表情原图、朋友圈配图。所有模式都不搬音视频原件、CG、壁纸和缓存。仍需解压原包。",
  custom: "勾选要保留的模块，角色卡为必选。API 请单独选择。",
};
function setMode(m) {
  mode = m;
  document.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === m));
  $("#modules").hidden = m !== "custom";
  $("#explain").textContent = explain[m];
  resetResult();
}
$("#modes").onclick = (e) => {
  if (e.target.dataset.mode) setMode(e.target.dataset.mode);
};
function update(p) {
  progress.value = p.percent;
  status.textContent = p.message;
}
function fail(e) {
  status.textContent =
    e.message +
    "\n请核对原手机和格式。文件过大时，可用电脑或先轻量导出。只有目标端支持合并且编号一致时才分批导入。";
}
function showSpaces(r) {
  $("#spaceRow").hidden = false;
  $("#space").innerHTML = opt("", "请选择…") + r.names.map((v, i) => opt(i, v)).join("");
}
async function inspect() {
  resetResult();
  scan = null;
  $("#customize").hidden = true;
  $("#options").hidden = !file;
  $("#scan").textContent = "";
  fileInfo();
  if (!file) {
    setBusy(false);
    return;
  }
  setBusy(true);
  try {
    const r = await localTask({ action: "scan", file, space }, update);
    if (from !== r.from) {
      const previous = from;
      from = r.from;
      if (to === from) to = previous;
      render();
    }
    status.textContent = "";
    if (r.type === "spaces") {
      showSpaces(r);
      return;
    }
    scan = r;
    const c = r.counts;
    $("#scan").textContent =
      `已识别 ${apps[from]} · 角色 ${c.characters} · 聊天 ${c.messages} · 群聊 ${c.groups} · ${r.history ? "记忆库原始条目" : "记忆"} ${c.memories} · 剧情正文 ${c.lines} · 动态 ${c.posts} · 世界书 ${c.books}` +
      (file.size > 50 * 1048576 ? "。文件较大，建议选轻量搬家或使用电脑。" : "");
    $("#actors").innerHTML = checks(r.actors);
    $("#memoryMode").value = "both";
    $("#storyDates").checked = false;
    $("#palaceActor").innerHTML =
      opt("", "请选择…") +
      r.actors
        .map(([id, name], i) => {
          const n = r.history?.byActor?.[id];
          return opt(
            id,
            i + 1 + " · " + name + (n ? " · 共 " + n.total + " 条，剧情 " + n.story + " 条 · " + id : ""),
          );
        })
        .join("");
    historyOptions();
    $("#customize").hidden = false;
  } catch (e) {
    fail(e);
  } finally {
    setBusy(false);
  }
}
input.onchange = () => {
  file = input.files[0];
  space = null;
  $("#spaceRow").hidden = true;
  $("#keyMode").value = "none";
  setMode("normal");
  inspect();
};
$("#options").onchange = (e) => {
  resetResult();
  if (e.target.id === "memoryMode") historyOptions();
  if (e.target.id === "space") {
    space = $("#space").value === "" ? null : +$("#space").value;
    inspect();
  }
};
function link(id, blob, name) {
  const a = $("#" + id);
  a.href = URL.createObjectURL(blob);
  a.download = name;
}
convert.onclick = () => {
  if (!scan || busy) return;
  const keys = checked("modules"),
    actors = checked("actors");
  const single = isSupplement();
  if (single && !$("#palaceActor").value) return alert("请指定一位补录角色");
  if (!single && !actors.length) return alert("请至少保留一位角色");
  const opts = single
    ? { memoryMode: $("#memoryMode").value, palaceActor: $("#palaceActor").value }
    : {
        storyDates: isHistory() && $("#storyDates").checked && (mode !== "custom" || keys.includes("story")),
        memoryMode: isHistory() ? $("#memoryMode").value : undefined,
        keyMode: $("#keyMode").value,
        storyMode: $("#storyRow").hidden ? "both" : $("#storyMode").value,
        stripStatus: $("#clean").checked,
        includeForum: !$("#forumRow").hidden && $("#forum").checked,
        light: mode === "light" || (mode === "custom" && !keys.includes("images")),
      };
  if (!single && mode === "custom") opts.modules = [...keys, "api"];
  if (!single && actors.length < scan.actors.length) opts.actors = actors;
  modal(
    "搬家前确认",
    single
      ? `<p>${esc($("#memoryMode").selectedOptions[0].textContent)}</p><div class="note">${esc($("#palaceActor").selectedOptions[0].textContent)}</div><p>${esc($("#memoryHint").textContent)} 只生成文字，不含向量。请先保留原备份，向量重建可能产生费用。</p><button class="primary" id="go">生成单角色 JSON</button><button id="cancel">返回</button>`
      : mapping(from, to) +
          (isHistory()
            ? "<p>" +
              esc(
                mode === "custom" && !keys.includes("memory")
                  ? "本次不迁移记忆"
                  : $("#memoryMode").selectedOptions[0].textContent,
              ) +
              (opts.storyDates ? "。普通剧情也会复制到角色见面记录，可能影响聊天上下文。" : "") +
              "</p>"
            : "") +
          `<div class="note">已选 ${actors.length} 位角色 · ${opts.light ? "不带聊天和动态图片" : "含可迁移的图片"}<br>${esc($("#keyMode").selectedOptions[0].textContent)}</div>
 ${opts.keyMode === "full" ? '<p class="danger">转换包将包含明文 API 密钥，只能自己保管，切勿分享。</p>' : ""}
 <p>请保留双方原备份，先在空白环境试导。恢复可能会覆盖已有数据。</p><button class="primary" id="go">了解并开始搬家</button><button id="cancel">返回</button>`,
  );
  $("#cancel").onclick = close;
  $("#go").onclick = async () => {
    close();
    resetResult();
    setBusy(true);
    try {
      const r = await localTask({ file, from, to, space, options: opts }, update);
      if (r.type !== "done") throw Error("请重新选择空间");
      const info = r.report.join("\n");
      status.textContent = info;
      link(
        "again",
        new Blob([r.buffer], {
          type:
            to === "nuo"
              ? "application/gzip"
              : r.filename.endsWith(".json")
                ? "application/json"
                : "application/zip",
        }),
        r.filename,
      );
      link("report", new Blob([info], { type: "text/plain;charset=utf-8" }), "yumo-report.txt");
      $("#downloads").hidden = false;
      $("#again").click();
      try {
        const rows = JSON.parse(localStorage.getItem("yumo.history") || "[]");
        localStorage.setItem(
          "yumo.history",
          JSON.stringify([{ date: Date.now(), from, to, mode, info }, ...rows].slice(0, 40)),
        );
      } catch {}
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
      if (!$("#move").hidden) status.scrollIntoView({ block: "center" });
    }
  };
};
async function navigate(tab) {
  for (const b of document.querySelectorAll("[data-tab]")) {
    const selected = b.dataset.tab === tab;
    $("#" + b.dataset.tab).hidden = !selected;
    b.classList.toggle("on", selected);
  }
  if (tab === "assistant") assistant();
  if (tab === "mine") mine();
  window.scrollTo(0, 0);
}
document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => navigate(b.dataset.tab)));
render();
initInbox();
setMode("normal");
try {
  if (localStorage.getItem("yumo.read") !== "2") about(true);
} catch {
  about(true);
}
