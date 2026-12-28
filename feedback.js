import { $, modal } from "./ui.js";
import { saveTicket } from "./inbox.js";
async function screenshot(file) {
  if (!file) return "";
  if (file.size > 10 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw Error("请选择 10 MB 以内的 PNG、JPEG 或 WebP 截图");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = bitmap.width * scale;
  c.height = bitmap.height * scale;
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  const result = c.toDataURL("image/jpeg", 0.78);
  if (result.length > 1400000) throw Error("截图过大，请裁剪后再试");
  return result;
}
export function feedback() {
  if (location.hostname.endsWith(".github.io"))
    return modal("问题反馈与许愿", "静态版未连接反馈后台，请在正式站提交。");
  modal(
    "问题反馈与许愿",
    `<form id="feedback"><select name="type"><option>问题反馈</option><option>功能许愿</option></select>
 <label>详细描述<textarea required maxlength="2500" rows="5" name="text" placeholder="遇到了什么问题，或者有什么愿望？"></textarea></label>
 <label>截图（选填）<input id="screenshot" type="file" accept="image/png,image/jpeg,image/webp"></label>
 <label>联系方式（选填）<input name="contact" maxlength="120" placeholder="小红书号、QQ 或邮箱"></label>
 <p>请勿填写小手机链接、邀请码、API 密钥及私人聊天，截图请先打码。不接受付费项目。提交后仅将本表内容发送给末末，不附带搬家文件。回复凭据会保存在此浏览器。下次打开网站时可在「我的 → 消息中心」查看回复。</p>
 <button class="primary">提交给末末</button><p role="status"></p></form>`,
  );
  $("#feedback").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target,
      data = Object.fromEntries(new FormData(f));
    const button = f.querySelector("button"),
      msg = f.querySelector('[role="status"]');
    if (!data.text.trim() || /https?:|www\.|sk-[\w-]{12,}/i.test(data.text + data.contact)) {
      msg.textContent = "请填写描述，移除网址和密钥。";
      return;
    }
    button.disabled = true;
    try {
      data.image = await screenshot($("#screenshot").files[0]);
      const r = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        redirect: "error",
      });
      const receipt = r.status === 201 && await r.json();
      if (!receipt.ok) throw Error("未确认送达，请保留内容并稍后再试。");
      const saved = saveTicket(receipt.ticket);
      if (f.isConnected) modal("米悠收到了", saved
        ? "反馈已提交。请用同一浏览器打开本站，在「我的 → 消息中心」查看末末的回复。清除网站数据会丢失收信凭据。"
        : "反馈已提交，但浏览器未能保存收信凭据，无法接收这条反馈的回复。");
    } catch (e) {
      msg.textContent = e.message;
    } finally {
      button.disabled = false;
    }
  };
}
