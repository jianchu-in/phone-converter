import { $, esc, modal } from "./ui.js";

const ticketKey = "yumo.feedback.tickets", seenKey = "yumo.feedback.seen";
function stored(key) {
  try {
    const values = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(values)) return values.filter((v) => typeof v === "string");
  } catch {}
  return [];
}
const tickets = () => stored(ticketKey).filter((v) => /^[a-f0-9]{64}$/.test(v));
export function saveTicket(ticket) {
  if (!ticket || !/^[a-f0-9]{64}$/.test(ticket)) return false;
  try {
    localStorage.setItem(ticketKey, JSON.stringify([...new Set([ticket, ...tickets()])]));
    return true;
  } catch {
    return false;
  }
}

let messages = [], pending, lastCheck = 0;
const seen = new Set(stored(seenKey));
const unread = (m) => !seen.has(m.id);
function badge() {
  const count = messages.filter(unread).length;
  const banner = $("#newMail");
  banner.hidden = !count;
  banner.textContent = count ? "你有 " + count + " 条未读消息，点击查看 →" : "";
  const label = $("#inboxLink small");
  if (label) label.textContent = count ? count + " 条未读" : "末末的回复和全站公告";
}
async function load() {
  const keys = tickets(), all = new Map();
  // Always check public announcements, including on browsers with no feedback.
  for (let i = 0; i === 0 || i < keys.length; i += 10) {
    const r = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "inbox", tickets: keys.slice(i, i + 10) }),
      redirect: "error",
    });
    if (!r.ok) throw Error();
    for (const m of (await r.json()).messages) all.set(m.id, m);
  }
  messages = [...all.values()].sort((a, b) => b.at - a.at);
  lastCheck = Date.now();
  badge();
}
function refresh() {
  return pending ??= load().finally(() => { pending = null; });
}
function markRead(items) {
  for (const m of items) seen.add(m.id);
  try {
    localStorage.setItem(seenKey, JSON.stringify(messages.filter((m) => seen.has(m.id)).map((m) => m.id)));
  } catch {}
  badge();
}
const date = (t) => new Date(t).toLocaleString();
function show(panel, messages) {
  const count = messages.filter(unread).length;
  panel.innerHTML = '<div class="heading"><p>共 ' + messages.length + ' 条</p>' +
    '<button class="link" id="readAll"' + (count ? "" : " hidden") + '>全部已读</button></div>' +
    (messages.map((m) => `<details><summary><strong>${m.submitted ? "末末回复了你的" + esc(m.type) : "全站公告"}</strong>
      <span class="unread"${unread(m) ? "" : " hidden"}>未读</span><small>${date(m.at)}</small></summary>
      ${m.submitted ? "<p>提交于 " + date(m.submitted) + "</p>" : ""}
      <div class="note">${esc(m.text)}</div></details>`).join("") || "<p>暂时没有消息。</p>");
  panel.querySelectorAll("details").forEach((row, i) => {
    row.ontoggle = () => {
      if (!row.open || !unread(messages[i])) return;
      markRead([messages[i]]);
      row.querySelector(".unread").hidden = true;
      panel.querySelector("#readAll").hidden = !messages.some(unread);
    };
  });
  $("#readAll").onclick = () => {
    markRead(messages);
    panel.querySelectorAll(".unread, #readAll").forEach((el) => (el.hidden = true));
  };
}
export async function inbox() {
  modal("消息中心", `<p>私信仅在提交反馈的浏览器中接收。清除网站数据或更换浏览器后，将无法接收原反馈的回复。</p>
    <div id="mailList" role="status">正在查看消息…</div><button id="checkMail" class="link">刷新消息</button>`);
  const panel = $("#mailList");
  $("#checkMail").onclick = inbox;
  try {
    await refresh();
    if (panel.isConnected) show(panel, messages);
  } catch {
    if (panel.isConnected) panel.textContent = "暂时无法查看消息，请稍后刷新。";
  }
}
export function initInbox() {
  if (location.hostname.endsWith(".github.io")) return;
  $("#newMail").onclick = inbox;
  const check = () => {
    if (!document.hidden && Date.now() - lastCheck > 30000) refresh().catch(() => {});
  };
  check();
  window.addEventListener("pageshow", check);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("storage", (event) => {
    if (event.key === seenKey) {
      for (const id of stored(seenKey)) seen.add(id);
      badge();
    }
  });
}
export function bindInbox() {
  $("#inboxLink").onclick = inbox;
  $("#inboxLink").hidden = location.hostname.endsWith(".github.io");
  badge();
}
