import { $, esc, modal, entry, copy, opt } from "./ui.js";
import { apps, targets } from "./transfer.mjs?v=21";
import { openVault } from "./vault.js";
import { feedback } from "./feedback.js?v=23";
export const formats = {
  float: "常规或合并备份 · ZIP",
  sully: "整合或文字备份 · ZIP / JSON",
  nuo: "完整备份 · JSON.GZ",
  link: "v2 完整备份 · ZIP",
  ephone: "兔K机、330 等 Legacy JSON",
};
const help = {
  float:
    "勾选角色、聊天、设置与规则、社交内容、记忆、创作等需要的模块。想带图片请选择含聊天和朋友圈图片的合并备份，不能只选媒体包。",
  sully: "使用单空间整合或文字备份，或多空间 ZIP。需含角色。媒体专项不能单独搬家，文字包可能缺图。",
  nuo: "原始 .json.gz 直接选择即可。从 GitHub 下载了多份 JSON 时，请在原手机选糯叽机，点「糯叽机 JSON 恢复」尝试搬到 Float，不要自行压缩。与糯米机 SullyOS 是不同项目。",
  link: "选择带有 link-backup.json 和媒体目录的原始 v2 ZIP 文件。线下消息按剧情整理，记忆仅提取有效事件正文。",
  ephone: "仅适配与 ePhone Legacy 数据表相同的 JSON。兔K机、330 不同版本可能不兼容。",
};
const map = {
  float: ["角色卡", "聊天", "角色记忆", "剧情", "朋友圈", "世界书", "模型 API"],
  sully: ["神经链接", "Message", "传统记忆", "剧情剧场", "哔哔", "世界书", "API 预设"],
  nuo: ["角色", "聊天", "记忆摘要", "此时此刻", "动态", "世界书", "API 预设"],
  link: ["角色", "聊天", "事件记忆", "线下记录", "VOOM", "世界书", "模型供应商"],
  ephone: ["好友人设", "聊天历史", "—", "原聊天正文", "空间动态", "世界书", "API 预设"],
};
export function mapping(a, b) {
  const pair = [a, b];
  const limits = [
    "聊天图片尽量保留，外链可能失效。语音仅带文字或占位。音视频原件、向量、剧情 CG、收藏和独立应用数据不迁移。",
  ];
  if (pair.includes("link"))
    limits.push("Link 按 v2 样本匹配，群聊暂不支持，事件记忆和 VOOM 互动不能完整还原。");
  if (pair.includes("sully"))
    limits.push(
      "哔哔仅支持部分配图和评论，可见范围可能变化。导入糯米机时同角色私聊按时间合并，点赞和地点另存文字。",
    );
  const history = a === "float" && b === "sully";
  if (history)
    limits.push(
      "请在 Float 同时导出角色卡与素材、记忆、创作与玩法和聊天数据。剧情摘要随记忆迁入，剧情正文和独立见面进「见面 → 剧情」，聊天线下和普通面对面进「陪伴 → 见面记录」。未纳入记忆的独立剧情不生成角色摘要。",
    );
  if (pair.includes("nuo")) limits.push("糯叽机按 v5 格式匹配，群聊、记忆及图片请试导核对。");
  if (pair.includes("ephone")) limits.push("ePhone 不迁移独立记忆，剧情仅保留原会话文字。");
  return (
    `<h3>${apps[a]} → ${apps[b]}</h3>` +
    map[a]
      .map(
        (v, i) =>
          `<div class="row"><span>${history && i === 3 ? "剧情及线下" : v}</span>→　${history && i === 2 ? "神经链接 / 记忆宫殿" : history && i === 3 ? "剧情 / 见面记录" : map[b][i]}</div>`,
      )
      .join("") +
    limits.map((t) => "<p>" + t + "</p>").join("")
  );
}
const faq = [
  [
    "为什么转换失败或白屏？",
    "先核对方向、版本和文件完整性。大文件解压时可能超出内存。建议换电脑、在源应用轻量导出，或在扫描成功后选轻量搬家。保持页面在前台，关闭其他占用内存的应用。",
  ],
  [
    "可以分批搬家吗？",
    "先备份两边。仅在源应用可分批导出、各批编号稳定且目标端支持合并时，才分批转换并逐次选合并导入。每批都应含角色和必要关联记录。不要直接拆 ZIP。",
  ],
  [
    "为什么图片或语音少了？",
    "文字备份往往只有描述。请导出带图片的完整包。轻量模式不带聊天和朋友圈配图。外链不联网补图，语音仅保留可用文字。",
  ],
  [
    "搬家后角色还记得我吗？",
    "尽量迁入人设、对话和记忆文字。不同应用读取记忆的方式不同，迁移后请核对身份、世界书、角色关联和模型设置。",
  ],
  [
    "生成成功却不能导入？",
    "生成文件不代表目标端已验证。不要改后缀或重新压缩，请检查目标版本、恢复入口和剩余空间。建议先在空白环境测试。",
  ],
  ["会覆盖原数据吗？", "转换不修改原始文件。恢复时可能覆盖目标手机的数据，务必先备份。"],
  [
    "API 为什么不能用？",
    "检查是否选择了迁移密钥，核对供应商、模型及地址。只迁移兼容的模型预设，生图和语音需另行核对。",
  ],
  [
    "站长能看到我的聊天吗？",
    "常规转换只在本机进行。请勿在反馈和 AI 提问中填写私人聊天、密钥、网址或邀请码。",
  ],
  ["收费吗？", "yumo站永久免费。使用自己的 API 提问可能产生供应商费用。"],
  ["如何安装？", "在「我的」查看添加到主屏幕的操作方法。"],
];
const questions = () =>
  faq.map(([q, a]) => `<details><summary>${q}</summary><p>米悠　${a}</p></details>`).join("");
const steps = [
  "保留两边原备份，先从原手机导出完整数据。",
  "选择原手机、新手机，再选择备份。识别后核对方向和账号。",
  "选择模式、角色和 API 方案，确认哪些能搬。",
  "转换后保存文件，核对报告，在目标端空白环境试导。",
];
const prompt = `我希望把【原小手机】的备份迁移至【目标小手机】。我会提供允许分享的脱敏样本或开源代码。请先分析文件结构、版本、关联编号、媒体引用以及目标应用的恢复校验，列出双方功能对照、可保留和不能迁移的数据。
重点保留角色卡、身份绑定、私聊、群聊、图片、角色记忆、剧情与线下、朋友圈评论及世界书。仅迁移兼容 API 方案，密钥留空。保留发言人、时间顺序及数据关联，不要虚构缺失记录。
请按目标应用的真实格式生成可下载文件。若无法直接生成，请提供可离线运行的本地 HTML 或 JS 转换工具和使用步骤。不得只改后缀、覆盖原备份或上传隐私数据。请给出数量对照和缺失报告，说明如何在空白环境试导，未实际验证的部分请明确说明。`;
export function guide(tab = "phones") {
  if (tab === "other") {
    modal(
      "站外搬家自助",
      `<p>没有收录的小手机可以尝试以下方法。</p><h3>01　准备示例</h3><p>写下两款小手机名称。用测试角色、几条消息和记忆导出两边的示例备份。若项目开源，也可提供允许分享的源码。请勿提供禁止二传的链接、密钥和私人数据。</p><h3>02　选择工具</h3><p>可自行选择 ChatGPT、Gemini、Claude 等支持文件处理的工具。其能否返回文件取决于具体模式。</p><h3>03　发送示例和提示词</h3><article id="prompt">${prompt}</article><button class="primary" id="copyPrompt">复制提示词</button><p>填好名称再发送。保留原始文件，先试导后正式搬家。</p>`,
    );
    $("#copyPrompt").onclick = () => copy(prompt);
    return;
  }
  modal(
    "如何搬家",
    `<img class="dialogPet" src="./miyou.svg" alt="米悠"><p>yumo站 · 2.0</p><div style="clear:both"></div><div class="tabs">${["已收录小手机", "搬家步骤", "常见问题"].map((v, i) => `<button data-panel="${i}">${v}</button>`).join("")}</div><div id="panel"></div>${entry("outside", "站外搬家自助", "没有找到你的小手机？")}`,
  );
  const show = (i) => {
    document
      .querySelectorAll("[data-panel]")
      .forEach((b) => b.classList.toggle("on", Number(b.dataset.panel) === i));
    $("#panel").innerHTML = [
      Object.keys(apps)
        .map(
          (k) =>
            `<details><summary>${apps[k]}<small>可转至 ${targets(k)
              .map((v) => apps[v])
              .join("、")}</small></summary><p>${formats[k]} · ${help[k]}</p></details>`,
        )
        .join(""),
      steps.map((s, i) => `<div class="row">0${i + 1}　${s}</div>`).join(""),
      questions(),
    ][i];
  };
  document.querySelectorAll("[data-panel]").forEach((b) => (b.onclick = () => show(Number(b.dataset.panel))));
  $("#outside").onclick = () => guide("other");
  show(tab === "faq" ? 2 : 0);
}
export function assistant() {
  $("#assistant").innerHTML =
    `<div class="page"><div><div class="eyebrow">MIYOU</div><h2>你好，我是米悠</h2><p>想带着回忆搬去哪里？</p></div><img src="./miyou.svg" alt=""></div>${entry("offsite", "站外搬家自助", "未收录的小手机 · 一键复制提示词")}${entry("ai", "AI 智能问答", "使用自己的模型 API")}${entry("manual", "搬家说明手册")}${entry("wish", "问题反馈与许愿")}<h3>常见问题</h3>${questions()}`;
  $("#offsite").onclick = () => guide("other");
  $("#manual").onclick = () => guide();
  $("#wish").onclick = feedback;
  $("#ai").onclick = () =>
    openVault((list) => {
      const choices = list.filter((p) => p.category === "模型");
      if (!choices.length) return modal("米悠问答", "请先在「我的」保存一套兼容 OpenAI 的模型 API。");
      modal(
        "米悠问答",
        `<p>仅发送手册和你输入的问题至选定的服务商，不附带备份。可能扣费，请勿输入隐私内容。</p><select id="model">${choices.map((a, i) => opt(i, a.name)).join("")}</select><textarea id="question" rows="4" placeholder="输入搬家问题"></textarea><button id="ask" class="primary">确认使用自己的 API 提问</button><div id="answer"></div>`,
      );
      const ask = $("#ask"),
        answer = $("#answer");
      ask.onclick = async () => {
        const a = choices[$("#model").value],
          q = $("#question").value.trim();
        if (!q) return;
        ask.disabled = true;
        answer.textContent = "米悠正在查看说明手册…";
        try {
          const url = new URL(a.baseUrl);
          if (url.protocol !== "https:" || url.username || url.password) throw Error();
          url.pathname =
            url.pathname.replace(/\/$/, "").replace(/\/chat\/completions$/, "") + "/chat/completions";
          const r = await fetch(url, {
            method: "POST",
            redirect: "error",
            credentials: "omit",
            signal: AbortSignal.timeout(60000),
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + a.apiKey },
            body: JSON.stringify({
              model: a.defaultModel,
              messages: [
                {
                  role: "system",
                  content:
                    "你是末末的 yumo站搬家助手米悠。仅依手册简短回答，不索要链接、密钥和备份，不确定就建议反馈。" +
                    JSON.stringify([help, faq, steps, map, Object.keys(apps).map((k) => [k, targets(k)])]),
                },
                { role: "user", content: q },
              ],
            }),
          });
          if (!r.ok) throw Error();
          answer.textContent = (await r.json()).choices[0].message.content;
        } catch {
          answer.textContent = "请求失败，请核对 HTTPS 地址、模型、密钥或跨域设置。";
        } finally {
          ask.disabled = false;
        }
      };
    });
}
