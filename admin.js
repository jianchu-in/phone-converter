import { $, esc, opt, download, copy } from "./ui.js";
let token = "",
  rows = [];
const states = ["待查看", "处理中", "已采纳", "已完成", "暂不支持"];
const report = (msg) => ($("p").textContent = msg);
async function api(method = "GET", id = "", body, notice = false) {
  if (location.hostname.endsWith(".github.io")) throw Error("请在正式站登录后台。");
  const r = await fetch("/api/feedback" + (notice ? "?action=notice" : id ? "?id=" + encodeURIComponent(id) : ""), {
    method,
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    redirect: "error",
  });
  if (r.status === 409) throw Error("消息已更新或该反馈无法接收回复，请刷新后再试。");
  if (r.status === 422) throw Error("已达数量上限。最多保留 20 条公告，每条反馈最多回复 50 次。");
  if (r.status === 429) throw Error("操作频繁，请稍后再试。");
  if (!r.ok) throw Error("访问失败，请检查管理密码和服务配置。");
  return r.json();
}
$("select").innerHTML = ["全部", ...states].map((v) => opt(v)).join("");
const messageHTML = (m) =>
  `<div class="note"><small>${new Date(m.at).toLocaleString()}</small>${esc(m.text)}</div>`;
function showAnnouncements(messages) {
  const list = $("#announcements");
  list.innerHTML = messages.map((m) => messageHTML(m) + '<button class="danger">撤下公告</button>').join("") ||
    "<p>尚未发布公告。</p>";
  list.querySelectorAll("button").forEach((button, i) => {
    button.onclick = () => {
      if (confirm("撤下这条公告？已阅读的用户可能已保存内容。"))
        updateAnnouncements(button, { remove: messages[i].id });
    };
  });
}
async function updateAnnouncements(button, body) {
  button.disabled = true;
  try {
    const { messages } = await api("PATCH", "", body, true);
    showAnnouncements(messages);
    if (body.message) $("#announcement").value = "";
  } catch (e) {
    alert(e.message);
  } finally {
    button.disabled = false;
  }
}
$("#nuoTemplate").onclick = () => {
  const draft = $("#announcement");
  if (draft.value.trim() && !confirm("替换当前公告草稿？")) return;
  draft.value = "从 GitHub 下载了多份糯叽机 JSON 的朋友，可以在搬家页将原手机选为「糯叽机」，点击「糯叽机 JSON 恢复」，在电脑上直接选择原始文件夹试读，无需自己压缩。多用户可以合并到同一份 Float 备份，请先核对各身份对应的角色。请保留原文件，先核对角色和聊天数量，再在空白 Float 环境试导。若识别不全，可以通过「我的 → 问题反馈与许愿」发来工具生成的结构摘要，请不要发送备份和聊天内容。";
  draft.focus();
};
$("#publish").onclick = () => {
  const message = $("#announcement").value.trim();
  if (!message) return alert("请填写公告。");
  if (confirm("确定发布全站公告？所有访客都能看到以下内容。\n\n" + message))
    updateAnnouncements($("#publish"), { message });
};
$("#broadcast").ontoggle = async () => {
  if (!$("#broadcast").open) return;
  try {
    const { messages } = await api("POST", "", { action: "inbox", tickets: [] });
    showAnnouncements(messages);
  } catch (e) {
    $("#announcements").textContent = e.message;
  }
};
function replyPanel(v) {
  if (!v.canReply) return '<p>这条旧反馈没有收信凭据，无法私信。通用解决办法可以另发全站公告。</p>';
  return `<div class="replyPanel"><strong>私信回复</strong>
    <p>仅提交这条反馈的浏览器可查看。用户下次打开网站时会收到提醒。</p>
    <div class="sent">${v.replies.map(messageHTML).join("")}</div>
    <textarea class="reply" rows="4" maxlength="1500" placeholder="写给这位用户的回复" aria-label="私信内容"></textarea>
    <button class="primary" data-cmd="reply">发送私信</button><p role="status"></p></div>`;
}
function draw() {
  const shown = rows.filter(
    (v) =>
      (!$("select").selectedIndex || v.state === $("select").value) &&
      (v.text + v.contact).includes($("input[type=search]").value),
  );
  $("#list").innerHTML = shown
    .map(
      (v) =>
        `<details><summary>${esc(v.type)} · ${esc(v.state)}<p>${new Date(v.at).toLocaleString()} · ${esc(v.text.slice(0, 42))}</p></summary><article>${esc(v.text)}</article><button data-cmd="copy">${esc(v.contact || "未留联系方式")}</button>${v.image ? '<button data-cmd="pic">查看截图</button><img style="max-width:100%">' : ""}<select>${states.map((s) => opt(s, s, s === v.state)).join("")}</select><textarea maxlength="1000" placeholder="内部备注，仅站长可见">${esc(v.note)}</textarea><div class="actions"><button data-cmd="save">保存状态和内部备注</button><button data-cmd="delete">删除</button></div>${replyPanel(v)}</details>`,
    )
    .join("");
  document.querySelectorAll("#list details").forEach((d, i) => {
    const v = shown[i];
    d.onclick = async (e) => {
      const cmd = e.target.dataset.cmd;
      try {
        if (cmd === "copy" && v.contact) await copy(v.contact);
        if (cmd === "pic") d.querySelector("img").src = (await api("GET", v.id)).image;
        if (cmd === "reply") {
          const editor = d.querySelector(".reply"), message = editor.value.trim();
          if (!message) return alert("请填写回复。");
          if (!confirm("只发送给这位反馈用户？\n\n" + message)) return;
          const button = e.target;
          button.disabled = editor.disabled = true;
          try {
            const { messages } = await api("PATCH", v.id, { action: "reply", message });
            v.replies = messages;
            editor.value = "";
            d.querySelector(".sent").innerHTML = messages.map(messageHTML).join("");
            d.querySelector('[role="status"]').textContent = "已发送，用户下次打开网站时可查看。";
          } finally {
            button.disabled = editor.disabled = false;
          }
        }
        if (cmd === "save") {
          await api("PATCH", v.id, {
            state: d.querySelector("select").value,
            note: d.querySelector("textarea").value,
          });
          await refresh();
        }
        if (cmd === "delete" && confirm("永久删除这条反馈和对应的私信？")) {
          await api("DELETE", v.id);
          await refresh();
        }
      } catch (err) {
        alert(err.message);
      }
    };
  });
}
async function refresh() {
  try {
    rows = await api();
    if (!Array.isArray(rows)) throw Error("未连接后台");
    $("#login").hidden = true;
    $("section").hidden = false;
    report("共 " + rows.length + " 条 · 待查看 " + rows.filter((v) => v.state === "待查看").length);
    draw();
  } catch (e) {
    report(e.message);
  }
}
$("#login").onsubmit = (e) => {
  e.preventDefault();
  token = $("input").value;
  $("input").value = "";
  refresh();
};
$("input[type=search]").oninput = $("select").onchange = draw;
$("#logout").onclick = () => location.reload();
$("#refresh").onclick = refresh;
$("#export").onclick = () => download(JSON.stringify(rows, null, 2), "反馈清单.json");
