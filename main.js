const $ = (selector) => document.querySelector(selector);
const fileInput = $("#file");
const convertButton = $("#convert");
const log = $("#log");
const progress = $(".progress");
const bar = $("#bar");
const advice = $("#sizeAdvice");
const storyMode = $("#storyMode");

let selectedFile = null;
let direction = "toFloat";
const isSully = () =>
  direction === "floatToSully" || direction === "sullyToFloat";
function busy(value) {
  document
    .querySelectorAll(
      ".dir, #choose, #source, #target, #file, #space, .grid select, .checks input",
    )
    .forEach((el) => (el.disabled = value));
  $("#swap").disabled = value || !routes[direction].reverse;
  convertButton.disabled = value || !selectedFile;
  if (!value) storyMode.disabled = direction === "ephoneToFloat";
}

function setStoryOptions(mode) {
  if (mode === "ephoneToFloat") {
    storyMode.innerHTML = '<option value="chat">保留在原私聊 / 群聊中</option>';
    storyMode.disabled = true;
    return;
  }
  storyMode.disabled = false;
  storyMode.innerHTML =
    '<option value="both">剧情 App + 线下消息</option><option value="offline">仅线下消息</option><option value="story">仅剧情 App</option>';
}

const apps = {
  float: {
    name: "Float",
    format: "常规或合并备份 · ZIP",
    accept: ".zip,application/zip",
    shape:
      '<path fill="#fff" d="M15 47a11 11 0 0 1-1-22 16 16 0 0 1 31-2 12 12 0 0 1 3 24Z"/>',
  },
  sully: {
    name: "糯米机",
    full: "糯米机 SullyOS",
    format: "整合或文字备份 · ZIP / JSON",
    accept: ".zip,.json,application/zip,application/json",
    shape:
      '<path fill="#82bf6d" d="M33 19q-3-15 14-14-1 14-14 14Z"/><path fill="#fffdf3" d="M8 39q2-24 24-24t24 24c0 16-48 16-48 0Z"/>',
  },
  nuo: {
    name: "糯叽机",
    format: "糯叽机备份 · GZ",
    accept: ".gz,application/gzip",
    shape:
      '<path fill="#fff1a5" d="M10 39Q7 20 24 18l-6-9 13 5 6-7 2 10q16 3 15 22c0 18-44 18-44 0Z"/>',
  },
  ephone: {
    name: "ePhone",
    full: "ePhone / 兔K机 / 330",
    format: "兼容兔K机、330 · Legacy JSON",
    accept: ".json,application/json,text/json",
    shape:
      '<rect x="12" y="5" width="40" height="54" fill="#fff" rx="10"/><path d="M27 11h10"/>',
  },
};
const sullyScope =
  "可搬角色、人设、私聊、基础群聊、记忆文字、世界书、剧情正文和部分动态。聊天和动态只支持部分图片，语音保留可用文字。";
const sullyLimits =
  "不含剧情 CG、独立面对面、收藏、音视频原件及 API 配置和密钥。单独的媒体包不能用于搬家。";
const routes = {
  floatToSully: {
    from: "float",
    to: "sully",
    reverse: "sullyToFloat",
    scope: sullyScope,
    limits: "要搬聊天图片，请选择含图片的合并备份。" + sullyLimits,
  },
  sullyToFloat: {
    from: "sully",
    to: "float",
    reverse: "floatToSully",
    scope: sullyScope,
    limits: sullyLimits,
  },
  toFloat: {
    from: "nuo",
    to: "float",
    reverse: "toNuojiji",
    scope:
      "可搬角色、身份、记忆、私聊、基础群聊、世界书、朋友圈和 API 预设。可以选择迁移剧情、线下和论坛。",
    limits: "完整迁移会包含 API Key，分享前请选择留空。",
  },
  ephoneToFloat: {
    from: "ephone",
    to: "float",
    scope:
      "兼容兔K机、330 的同结构备份。可搬角色、身份、私聊、基础群聊、世界书、空间动态和 API 设置。剧情与线下内容保留在原会话。",
    limits:
      "这是单向转换。不含角色长期记忆、通话、钱包和贴纸库。分享前请选择 API Key 留空。",
  },
  toNuojiji: {
    from: "float",
    to: "nuo",
    reverse: "toFloat",
    scope:
      "可搬角色、私聊、剧情、世界书、用户信息、朋友圈和 API 设置。剧情和线下按角色分别建立分页。",
    limits: "不含群聊、角色记忆和小红书。分享前请选择 API Key 留空。",
  },
};
const again = $("#again");
function clearResult() {
  if (again.hasAttribute("href")) URL.revokeObjectURL(again.href);
  again.removeAttribute("href");
  again.hidden = true;
  progress.hidden = true;
  bar.style.width = "0";
  log.textContent = "";
}
function endpoint(id, key, label) {
  const app = apps[key];
  $(id).innerHTML =
    `<span class="logo ${key}"><svg aria-hidden="true" viewBox="0 0 64 64">${app.shape}<path d="M24 31v3m16-3v3m-11 3q3 4 6 0"/><path stroke="#ffa998" stroke-width="4" d="M18 38h3m22 0h3"/></svg></span>${app.name}<small>${label}</small>`;
  $(id).setAttribute(
    "aria-label",
    `${label} ${app.full || app.name}，更换搬家方向`,
  );
}
function routeName({ from, to }) {
  return (
    (apps[from].full || apps[from].name) +
    " → " +
    (apps[to].full || apps[to].name)
  );
}
function switchDirection(nextDirection) {
  direction = nextDirection;
  const route = routes[direction];
  const source = apps[route.from];
  endpoint("#source", route.from, "原手机");
  endpoint("#target", route.to, "新手机");
  $("#swap").setAttribute(
    "aria-label",
    route.reverse ? "互换搬家方向" : "仅支持单向转换",
  );
  $("#swap path").setAttribute(
    "d",
    route.reverse ? "M3 8h17l-4-4M21 16H4l4 4" : "M4 12h16m-6-6 6 6-6 6",
  );
  document.querySelectorAll(".dir").forEach((button) => {
    const current = button.dataset.dir === direction;
    button.classList.toggle("active", current);
    button.setAttribute("aria-pressed", String(current));
  });
  $("#routeTitle").textContent = routeName(route);
  $("#scope").textContent = route.scope;
  $("#limits").textContent = route.limits;
  $("#pickTitle").textContent = "选择 " + source.name + " 备份";
  $("#fileName").textContent = source.format;
  fileInput.accept = source.accept;
  $("#spacePicker").hidden = true;
  $(".grid").hidden = $(".checks").hidden = isSully();
  $("#storyLabel").textContent =
    direction === "ephoneToFloat"
      ? "ePhone 剧情与线下消息"
      : direction === "toFloat"
        ? "剧情聊天导入方式"
        : "导入糯叽机的剧情分页";
  $("#forumOption").hidden = direction !== "toFloat";
  setStoryOptions(direction);
  selectedFile = null;
  fileInput.value = "";
  advice.hidden = true;
  clearResult();
  busy(false);
}
for (const [key, route] of Object.entries(routes)) {
  const button = document.createElement("button");
  button.dataset.dir = key;
  button.className = "dir";
  button.textContent = routeName(route);
  button.onclick = () => {
    $("#routes").close();
    if (key !== direction) switchDirection(key);
  };
  $("#choices").append(button);
}
for (const button of document.querySelectorAll("#source,#target,#choose")) {
  button.onclick = () => $("#routes").showModal();
}
$("#swap").onclick = () => switchDirection(routes[direction].reverse);
$("#help").onclick = () => $("#guide").showModal();
document
  .querySelectorAll(".close")
  .forEach(
    (button) => (button.onclick = () => button.closest("dialog").close()),
  );
$("#space").onchange = clearResult;
$(".grid").onchange = clearResult;
$(".checks").onchange = clearResult;

const install = $("#install");
const nativeInstall = $("#nativeInstall");
install.hidden =
  window.matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true;
$("#localNotice").hidden = location.protocol !== "file:";
install.onclick = () => $("#home").showModal();
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  nativeInstall.hidden = false;
  nativeInstall.onclick = async () => {
    nativeInstall.hidden = true;
    await event.prompt();
  };
});
window.addEventListener("appinstalled", () => {
  install.hidden = true;
  $("#home").close();
});

fileInput.addEventListener("change", () => {
  $("#spacePicker").hidden = true;
  $("#space").replaceChildren();
  clearResult();
  selectedFile = fileInput.files?.[0] || null;
  convertButton.disabled = !selectedFile;
  if (!selectedFile) return switchDirection(direction);

  const sizeMb = selectedFile.size / 1048576;
  $("#fileName").textContent = `${selectedFile.name} · ${sizeMb.toFixed(1)} MB`;
  advice.hidden = false;
  advice.className = `advice ${sizeMb >= 100 ? "warn" : "ok"}`;

  if (isSully()) {
    advice.textContent =
      sizeMb >= 100
        ? "文件较大，手机可能内存不足。建议用电脑或先导出文字备份。"
        : "仅迁移部分图片，剧情 CG 和音视频原件不随迁。请保留原备份。";
  } else if (direction === "ephoneToFloat") {
    advice.textContent =
      sizeMb >= 100
        ? `大文件模式（${sizeMb.toFixed(1)} MB）：建议使用电脑 Chrome/Edge。转换器只输出角色、私聊/群聊、世界书、用户信息、空间动态和 API 设置；贴纸库、外观、钱包、游戏、阅读等大区不会写入 Float。`
        : "请选择 ePhone Legacy JSON。兔K机、330 等互通版本会按同名核心数据表自动匹配，缺失模块将安全跳过。";
  } else {
    advice.textContent =
      sizeMb >= 100
        ? `已启用大文件模式（${sizeMb.toFixed(1)} MB）：只匹配转换所需模块。建议先在原应用清理音频、壁纸、贴纸、图片缓存、地图缓存、小说及不用的应用数据；浏览器内存不足时仍可能失败。`
        : "文件大小正常。转换器只生成已选择的核心数据，缓存和不支持的应用数据不会写入结果。";
  }
});

convertButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  if (
    direction === "toNuojiji" &&
    !window.confirm(`Float → 糯叽机转换注意事项

1. 因糯叽机是非开源项目，目前只能转换角色核心相关数据：角色卡、角色私聊消息、此时此刻剧情、世界书、用户信息、朋友圈和 API 设置。Float 群聊、角色记忆及小红书/论坛不转换。

2. 导入后请检查角色卡性别。若角色列表暂时没有显示消息，请进入通讯录并点击对应好友查看。角色记忆目前无法可靠转换，请根据原有聊天内容手动总结。

是否继续转换？`)
  )
    return;

  clearResult();
  busy(true);
  progress.hidden = false;
  bar.style.width = "3%";
  log.textContent =
    direction === "ephoneToFloat"
      ? "正在读取并识别 ePhone 互通备份…"
      : "正在读取并识别备份…";

  let worker;
  try {
    worker = new Worker(new URL("./worker.js?v=8", import.meta.url), {
      type: "module",
    });
  } catch {
    busy(false);
    log.textContent = "转换线程未启动，请通过网站打开转换器。";
    return;
  }

  worker.onmessage = ({ data }) => {
    if (data.type === "progress") {
      bar.style.width = `${data.percent}%`;
      log.textContent = data.message;
    }
    if (data.type === "spaces") {
      $("#space").replaceChildren(
        ...data.names.map((name, i) => new Option(name, String(i))),
      );
      $("#spacePicker").hidden = false;
      log.textContent =
        "请选择一个空间或账号，再点开始转换。Float 仅按账号筛选聊天和动态，其他资料为共享。";
      busy(false);
      worker.terminate();
    }
    if (data.type === "done") {
      const blob = new Blob([data.buffer], {
        type: data.filename.endsWith(".gz")
          ? "application/gzip"
          : "application/zip",
      });
      const link = again;
      link.hidden = false;
      link.href = URL.createObjectURL(blob);
      link.download = data.filename;
      link.click();

      bar.style.width = "100%";
      log.textContent = data.report.join("\n");
      busy(false);
      worker.terminate();
    }
    if (data.type === "error") {
      log.textContent = `转换失败：${data.message || "后台转换线程异常，请尝试电脑浏览器并刷新后重试"}`;
      busy(false);
      worker.terminate();
    }
  };

  worker.onerror = (event) => {
    log.textContent = `转换失败：${event.message || "Worker 未能启动或浏览器内存不足"}`;
    busy(false);
    worker.terminate();
  };

  try {
    if (isSully()) {
      worker.postMessage({
        file: selectedFile,
        direction,
        space: $("#spacePicker").hidden ? null : Number($("#space").value),
      });
      return;
    }
    const buffer = await selectedFile.arrayBuffer();
    worker.postMessage(
      {
        buffer,
        direction,
        options: {
          storyMode: storyMode.value,
          keyMode: $("#keyMode").value,
          stripStatus: $("#stripStatus").checked,
          includeForum: direction === "toFloat" && $("#includeForum").checked,
          largeMode: selectedFile.size >= 100 * 1048576,
        },
      },
      [buffer],
    );
  } catch (error) {
    log.textContent = `转换失败：${error instanceof Error ? error.message : String(error)}`;
    busy(false);
    worker.terminate();
  }
});

switchDirection("floatToSully");
