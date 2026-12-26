import { $, esc, opt, download, copy } from "./ui.js";
let token = "",
  rows = [];
const states = ["待查看", "处理中", "已采纳", "已完成", "暂不支持"];
const report = (msg) => ($("p").textContent = msg);
async function api(method = "GET", id = "", body) {
  if (location.hostname.endsWith(".github.io")) throw Error("请在正式站登录后台。");
  const r = await fetch("/api/feedback" + (id ? "?id=" + encodeURIComponent(id) : ""), {
    method,
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    redirect: "error",
  });
  if (!r.ok) throw Error("访问失败，请检查管理密码和服务配置。");
  return r.json();
}
$("select").innerHTML = ["全部", ...states].map((v) => opt(v)).join("");
function draw() {
  const shown = rows.filter(
    (v) =>
      (!$("select").selectedIndex || v.state === $("select").value) &&
      (v.text + v.contact).includes($("input[type=search]").value),
  );
  $("#list").innerHTML = shown
    .map(
      (v) =>
        `<details><summary>${esc(v.type)} · ${esc(v.state)}<p>${new Date(v.at).toLocaleString()} · ${esc(v.text.slice(0, 42))}</p></summary><article>${esc(v.text)}</article><button data-cmd="copy">${esc(v.contact || "未留联系方式")}</button>${v.image ? '<button data-cmd="pic">查看截图</button><img style="max-width:100%">' : ""}<select>${states.map((s) => opt(s, s, s === v.state)).join("")}</select><textarea maxlength="1000" placeholder="站长备注">${esc(v.note)}</textarea><div class="actions"><button data-cmd="save">保存</button><button data-cmd="delete">删除</button></div></details>`,
    )
    .join("");
  document.querySelectorAll("details").forEach((d, i) => {
    const v = shown[i];
    d.onclick = async (e) => {
      const cmd = e.target.dataset.cmd;
      try {
        if (cmd === "copy" && v.contact) await copy(v.contact);
        if (cmd === "pic") d.querySelector("img").src = (await api("GET", v.id)).image;
        if (cmd === "save") {
          await api("PATCH", v.id, {
            state: d.querySelector("select").value,
            note: d.querySelector("textarea").value,
          });
          await refresh();
        }
        if (cmd === "delete" && confirm("永久删除这条反馈？")) {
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
