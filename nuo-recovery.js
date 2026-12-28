import { $, localTask } from "./ui.js?v=22";

let nuoFiles;
let assignments = new Map();
function renderMapping(r) {
  const mapping = $("#mapping");
  mapping.replaceChildren();
  $("#names").hidden = !!r.identitySummary;
  for (const [i, item] of (r.identitySummary || []).entries()) {
    const row = document.createElement("section");
    const title = document.createElement("strong");
    title.textContent = (i + 1) + " · " + item.name;
    const counts = document.createElement("small");
    counts.textContent = `角色 ${item.roles.length} · 聊天 ${item.messages} · 群聊 ${item.groups} · 记忆 ${item.memories}`;
    const names = document.createElement("p");
    names.textContent = item.roles.join("、") || "仅保留用户身份，未关联角色";
    row.append(title, counts, names);
    mapping.append(row);
  }
  $("#manual").hidden = !r.manualRoles?.length;
  $("#assign").replaceChildren();
  $("#rescan").hidden = true;
  for (const role of r.manualRoles || []) {
    const label = document.createElement("label");
    label.textContent = role.name;
    const select = document.createElement("select");
    select.add(new Option("待核对（单独保留）", ""));
    r.identityChoices.forEach((item, i) => select.add(new Option((i + 1) + " · " + item.name, item.key)));
    select.value = role.owner;
    select.onchange = () => {
      resetDownload();
      if (select.value) assignments.set(role.id, select.value);
      else assignments.delete(role.id);
      $("#rescan").hidden = false;
      $("#status").textContent = "绑定已修改，请点击「按新绑定重新核对」。";
      updateButton();
    };
    label.appendChild(select);
    $("#assign").appendChild(label);
  }
}
function updateButton() {
  $("#convert").disabled = !$("#rescan").hidden || (!$("#partial").hidden && !$("#allowPartial").checked);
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
      options: { account: $("#account").value || "all", assignments: [...assignments], allowPartial: $("#allowPartial").checked,
        light: $("#light").checked, keyMode: "none", storyMode: "story", stripStatus: true },
    }, (p) => {
      bar.value = Math.max(bar.value, p.percent);
      $("#status").textContent = p.message;
    });
    if (scan) {
      showDiagnostic(r.diagnostic);
      if (r.accountMenu) {
        const selected = $("#account").value || "all";
        $("#account").replaceChildren(new Option("全部用户 · 合并到一个 ZIP", "all"),
          ...r.accountMenu.map((a) => new Option(a.label, a.value)));
        $("#account").value = selected;
        $("#accountBox").hidden = false;
      }
      renderMapping(r);
      $("#partial").hidden = !r.partial;
      const c = r.counts;
      $("#stats").textContent = (r.identitySummary ? "身份 " + r.identitySummary.length + " · " : "") + `角色 ${c.characters} · 聊天 ${c.messages} · 群聊 ${c.groups} · 记忆 ${c.memories}`;
      $("#names").textContent = r.actors.slice(0, 12).map(([, name]) => name).join("、") +
        (r.actors.length > 12 ? " 等" : "");
      $("#check").textContent = r.notes.join("\n");
      $("#review").hidden = false;
      $("#status").textContent = "试读完成。请先核对下方数量。";
    } else {
      const link = $("#save");
      link.href = URL.createObjectURL(new Blob([r.buffer], { type: "application/zip" }));
      const accountIndex = $("#account").selectedIndex;
      link.download = accountIndex > 0 ? r.filename.replace(/\.zip$/, "-account-" + accountIndex + ".zip") : r.filename.replace(/\.zip$/, $("#account").value === "all" ? "-all.zip" : ".zip");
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
    assignments = new Map();
    $("#accountBox").hidden = true;
    $("#account").replaceChildren();
    showDiagnostic();
    $("#light").checked = true;
    const size = nuoFiles.reduce((n, f) => n + f.size, 0);
    $("#selection").textContent = nuoFiles.length + " 个 JSON · " + (size / 1048576).toFixed(1) + " MB";
    run("scan");
  };
}
$("#account").onchange = $("#rescan").onclick = () => run("scan");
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
