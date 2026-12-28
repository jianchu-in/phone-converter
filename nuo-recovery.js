import { $, localTask } from "./ui.js?v=22";

let nuoFiles;
function updateButton() {
  $("#convert").disabled = !$("#partial").hidden && !$("#allowPartial").checked;
}
function resetDownload() {
  const link = $("#save");
  if (link.href) URL.revokeObjectURL(link.href);
  link.removeAttribute("href");
  $("#result").hidden = true;
}
function showDiagnostic(text) {
  $("#support").hidden = !text;
  $("#summary").textContent = text || "";
  $("#copy").textContent = "复制结构摘要";
}
async function run(action) {
  const scan = action === "scan";
  resetDownload();
  if (scan) {
    $("#review").hidden = true;
    $("#allowPartial").checked = false;
    $("#support").open = false;
  }
  $("#error").textContent = "";
  $("#status").textContent = "正在准备…";
  const bar = $("progress");
  bar.hidden = false;
  bar.value = 0;
  for (const el of document.querySelectorAll("button, input, select")) el.disabled = true;
  try {
    const r = await localTask({
      action, nuoFiles, from: "nuo", to: "float",
      options: { account: $("#account").value, allowPartial: $("#allowPartial").checked,
        light: $("#light").checked, keyMode: "none", storyMode: "story", stripStatus: true },
    }, (p) => {
      bar.value = Math.max(bar.value, p.percent);
      $("#status").textContent = p.message;
    });
    if (scan) {
      showDiagnostic(r.diagnostic);
      if (r.type === "accounts") {
        $("#account").replaceChildren(new Option("请选择账号…", ""),
          ...r.accounts.map((a) => new Option(a.label, a.value)));
        $("#accountBox").hidden = false;
        $("#status").textContent = "已找到多个账号或未标明账号的记录。请选择一个分组继续试读。";
        return;
      }
      $("#partial").hidden = !r.partial;
      const c = r.counts;
      $("#stats").textContent = `角色 ${c.characters} · 聊天 ${c.messages} · 群聊 ${c.groups} · 记忆 ${c.memories}`;
      $("#names").textContent = r.actors.slice(0, 12).map(([, name]) => name).join("、") +
        (r.actors.length > 12 ? " 等" : "");
      $("#check").textContent = r.notes.join("\n");
      $("#review").hidden = false;
      $("#status").textContent = "试读完成。请先核对下方数量。";
    } else {
      const link = $("#save");
      link.href = URL.createObjectURL(new Blob([r.buffer], { type: "application/zip" }));
      const accountIndex = $("#account").selectedIndex;
      link.download = accountIndex > 0 ? r.filename.replace(/\.zip$/, "-account-" + accountIndex + ".zip") : r.filename;
      $("#report").textContent = r.report.join("\n");
      $("#status").textContent = "备份已生成，请下载保存。";
      $("#result").hidden = false;
      $("#result").scrollIntoView({ block: "nearest" });
    }
  } catch (error) {
    $("#status").textContent = "";
    $("#error").textContent = error.message;
    if (error.diagnostic) showDiagnostic(error.diagnostic);
    if (scan) $("#support").open = true;
  } finally {
    bar.hidden = true;
    for (const el of document.querySelectorAll("button, input, select")) el.disabled = false;
    updateButton();
  }
}
for (const [selector, input] of [["#chooseFiles", "#files"], ["#chooseFolder", "#folder"]]) {
  $(selector).onclick = () => $(input).click();
  $(input).onchange = () => {
    if (!$(input).files.length) return;
    nuoFiles = Array.from($(input).files).filter((f) => /\.json$/i.test(f.name) && !f.name.startsWith("._"));
    $(input).value = "";
    $("#review").hidden = true;
    $("#accountBox").hidden = true;
    $("#account").replaceChildren();
    showDiagnostic();
    $("#light").checked = true;
    const size = nuoFiles.reduce((n, f) => n + f.size, 0);
    $("#selection").textContent = nuoFiles.length + " 个 JSON · " + (size / 1048576).toFixed(1) + " MB";
    run("scan");
  };
}
$("#account").onchange = () => {
  if ($("#account").value) run("scan");
  else {
    resetDownload();
    $("#review").hidden = true;
    $("#status").textContent = "请选择一个分组继续试读。";
    $("#error").textContent = "";
  }
};
$("#allowPartial").onchange = () => {
  resetDownload();
  updateButton();
};
$("#convert").onclick = () => run("convert");
$("#light").onchange = resetDownload;
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#summary").textContent);
    $("#copy").textContent = "已复制";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren($("#summary"));
    $("#copy").textContent = "已选中，请手动复制";
  }
};
