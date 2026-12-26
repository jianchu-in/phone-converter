import { $, entry, modal, about, esc, close } from "./ui.js";
import { openVault } from "./vault.js";
import { feedback } from "./feedback.js";
let install;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  install = e;
});
export function mine() {
  $("#mine").innerHTML =
    `<div class="page"><div><div class="eyebrow">YUMO STATION</div><h2>我的</h2></div></div>${entry("vault", "我的 API 库", "模型 · 图像 · 语音 · Word 导入导出")}${entry("history", "搬家历史", "仅在本机保留最近 40 份统计报告")}${entry("feedbackLink", "问题反馈与许愿")}${entry("install", "添加到主屏幕")}${entry("privacy", "数据与隐私")}${entry("about", "关于 yumo站", "2.0 · 永久免费")}`;
  $("#vault").onclick = () => openVault();
  $("#about").onclick = () => about();
  $("#feedbackLink").onclick = feedback;
  $("#privacy").onclick = () =>
    modal(
      "数据与隐私",
      "<article>搬家在本机完成，刷新页面会释放源文件和下载链接。历史只记录数量和转换说明。API 库使用独立密码加密，清除浏览器数据会丢失本地记录。<br><br>只有主动提交反馈或确认 AI 提问时，相应内容才会发往服务器。导出含密钥的备份和 Word 请勿外传。</article>",
    );
  $("#history").onclick = () => {
    const rows = JSON.parse(localStorage.getItem("yumo.history") || "[]");
    modal(
      "搬家历史",
      rows.length
        ? rows
            .map(
              (r) =>
                `<details><summary>${esc(new Date(r.date).toLocaleString())} · ${esc({ normal: "标准", light: "轻量", custom: "自定义" }[r.mode])}</summary><article>${esc(r.info)}</article></details>`,
            )
            .join("") + '<button id="erase" class="danger">清空历史</button>'
        : "还没有转换记录。",
    );
    if (rows.length)
      $("#erase").onclick = () => {
        if (confirm("清空本机搬家记录？")) {
          localStorage.removeItem("yumo.history");
          close();
        }
      };
  };
  $("#install").onclick = () => {
    modal(
      "添加到主屏幕",
      "<h3>iPhone · Safari</h3><p>从分享菜单选择「添加到主屏幕」，再点「添加」。</p><h3>安卓 · Chrome</h3><p>点右上角菜单选择「添加到主屏幕」，按提示安装或创建快捷方式。</p>" +
        (install ? '<button class="primary" id="promptInstall">安装应用</button>' : ""),
    );
    if (install)
      $("#promptInstall").onclick = () => {
        install.prompt();
        install = null;
        close();
      };
  };
}
