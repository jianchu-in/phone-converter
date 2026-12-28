export const $ = (s) => document.querySelector(s);
export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
export const opt = (v, name = v, selected = false) =>
  `<option value="${esc(v)}" ${selected ? "selected" : ""}>${esc(name)}</option>`;
export function modal(title, html) {
  $("#dialogTitle").textContent = title;
  $("#body").innerHTML = html;
  const d = $("dialog");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
$("dialog")?.addEventListener("close", () => {
  if (!$("dialog").open) $("#body").replaceChildren();
});
export const close = () => $("dialog").close();
export function about(first = false) {
  modal(
    "使用声明与免责声明",
    $("#letter").innerHTML + '<button class="primary" id="know">我已阅读并知晓</button>',
  );
  $("#know").onclick = close;
  if (first)
    $("dialog").addEventListener(
      "close",
      () => {
        try {
          localStorage.setItem("yumo.read", "2");
        } catch {}
      },
      { once: true },
    );
}
export function localTask(data, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./worker.js?v=22", import.meta.url), { type: "module" });
    worker.onmessage = ({ data: r }) => {
      if (r.type === "progress") {
        onProgress(r);
        return;
      }
      worker.terminate();
      if (r.type === "error") reject(Object.assign(Error(r.message), { diagnostic: r.diagnostic }));
      else resolve(r);
    };
    worker.onerror = () => {
      worker.terminate();
      reject(Error("转换线程中断，建议换电脑或导出较小的源备份。"));
    };
    worker.postMessage(data);
  });
}
export function download(data, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export const entry = (id, title, hint = "") =>
  `<button class="row" id="${id}"><span>${title}<small>${hint}</small></span></button>`;
export const copy = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    alert("已复制");
  } catch {
    alert("浏览器没有允许复制，请手动选择文字复制。");
  }
};
