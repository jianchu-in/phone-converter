document.querySelector("#app").innerHTML = `
  <section class="shell">
    <header>
      <span class="eyebrow">LOCAL · PRIVATE · OFFLINE · V8</span>
      <h1>小手机搬家转换器</h1>
      <p>选择搬家方向。文件只在本机转换，请保留原备份。</p>
    </header>

    <div class="card">
      <div class="direction sully">
        <button class="dir" data-dir="floatToSully">Float → 糯米机 SullyOS</button>
        <button class="dir" data-dir="sullyToFloat">糯米机 SullyOS → Float</button>
      </div>
      <div class="direction">
        <button class="dir active" data-dir="toFloat">糯叽机 → Float</button>
        <button class="dir" data-dir="ephoneToFloat">ePhone / 兔K机 / 330 → Float</button>
        <button class="dir" data-dir="toNuojiji">Float → 糯叽机</button>
      </div>

      <label class="drop">
        <input id="file" type="file" accept=".gz,application/gzip">
        <strong id="pickTitle">选择糯叽机 .gz 备份</strong>
        <span id="fileName">选择文件后自动判断大小并给出清理建议</span>
      </label>

      <p id="sullyNotice" hidden>迁移角色、人设、私聊、群聊、记忆文字、世界书、剧情正文和朋友圈。仅支持部分图片，语音保留可用文字。请先备份目标端，在空白环境试导，恢复可能覆盖已有数据。</p>
      <label id="spacePicker" hidden>选择要迁移的空间或账号 <select id="space"></select></label>
      <aside id="sizeAdvice" class="advice" hidden></aside>

      <div class="grid">
        <label>
          <span id="storyLabel">剧情聊天导入方式</span>
          <select id="storyMode"></select>
        </label>
        <label>
          <span>API Key</span>
          <select id="keyMode">
            <option value="full">完整迁移</option>
            <option value="blank">留空（安全模式）</option>
          </select>
        </label>
      </div>

      <div class="checks">
        <label><input id="stripStatus" type="checkbox" checked> 清理状态栏、思维链与控制标签</label>
        <label id="forumOption"><input id="includeForum" type="checkbox" checked> 糯叽机论坛导入 Float 小红书</label>
      </div>

      <button id="convert" disabled>开始转换</button>
      <div class="progress" hidden><div id="bar"></div></div>
      <pre id="log">等待选择备份…</pre>
    </div>

    <footer id="footerText">糯叽机剧情与线下不会混合：反向转换时按角色建立独立分页。</footer>
  </section>`;

const $ = selector => document.querySelector(selector);
const fileInput = $("#file");
const convertButton = $("#convert");
const log = $("#log");
const progress = $(".progress");
const bar = $("#bar");
const advice = $("#sizeAdvice");
const storyMode = $("#storyMode");

let selectedFile = null;
let direction = "toFloat";
const isSully = () => direction === "floatToSully" || direction === "sullyToFloat";
function busy(value) {
  document.querySelectorAll(".dir, #file, #space, .grid select, .checks input").forEach(el => el.disabled = value);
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
  storyMode.innerHTML = '<option value="both">剧情 App + 线下消息</option><option value="offline">仅线下消息</option><option value="story">仅剧情 App</option>';
}

function switchDirection(nextDirection) {
  direction = nextDirection;
  document.querySelectorAll(".dir").forEach(button => {
    button.classList.toggle("active", button.dataset.dir === nextDirection);
  });

  const sully = isSully();
  $("#sullyNotice").hidden = !sully;
  $("#spacePicker").hidden = true;
  $(".grid").hidden = sully;
  $(".checks").hidden = sully;
  const isNuojijiSource = nextDirection === "toFloat";
  const isEphoneSource = nextDirection === "ephoneToFloat";
  $("#pickTitle").textContent = isNuojijiSource
    ? "选择糯叽机 .gz 备份"
    : isEphoneSource
      ? "选择 ePhone / 兔K机 / 330 .json 备份"
      : "选择 Float .zip 备份";
  $("#storyLabel").textContent = isEphoneSource
    ? "ePhone 剧情与线下消息"
    : isNuojijiSource
      ? "剧情聊天导入方式"
      : "导入糯叽机的剧情分页";
  $("#forumOption").hidden = nextDirection !== "toFloat";
  $("#footerText").textContent = isEphoneSource
    ? "ePhone 的私聊、群聊及其中的剧情/线下内容会保留在原会话，不重复生成剧情页。"
    : "糯叽机剧情与线下不会混合：反向转换时按角色建立独立分页。";

  fileInput.accept = isNuojijiSource
    ? ".gz,application/gzip"
    : isEphoneSource
      ? ".json,application/json,text/json"
      : ".zip,application/zip";
  if (sully) {
    const fromFloat = direction === "floatToSully";
    $("#pickTitle").textContent = fromFloat ? "选择 Float 常规或合并备份 .zip" : "选择糯米机整合或文字备份 .zip / .json";
    fileInput.accept = fromFloat ? ".zip,application/zip" : ".zip,.json,application/zip,application/json";
    $("#footerText").textContent = "糯米机 SullyOS 与糯叽机 .gz 是不同格式。双向转换均排除 API 配置和密钥。";
  }
  setStoryOptions(nextDirection);

  selectedFile = null;
  fileInput.value = "";
  convertButton.disabled = true;
  advice.hidden = true;
  progress.hidden = true;
  bar.style.width = "0";
  $("#fileName").textContent = "选择文件后自动判断大小并给出清理建议";
  log.textContent = "等待选择备份…";
}

document.querySelectorAll(".dir").forEach(button => {
  button.addEventListener("click", () => switchDirection(button.dataset.dir));
});

fileInput.addEventListener("change", () => {
  $("#spacePicker").hidden = true;
  selectedFile = fileInput.files?.[0] || null;
  convertButton.disabled = !selectedFile;
  if (!selectedFile) return;

  const sizeMb = selectedFile.size / 1048576;
  $("#fileName").textContent = `${selectedFile.name} · ${sizeMb.toFixed(1)} MB`;
  advice.hidden = false;
  advice.className = `advice ${sizeMb >= 100 ? "warn" : "ok"}`;

  if (isSully()) {
    advice.textContent = sizeMb >= 100
      ? "文件较大，手机可能内存不足。建议用电脑或先导出文字备份。"
      : "转换后请核对下方的数量和缺失提示。源文件不会被修改。";
  } else if (direction === "ephoneToFloat") {
    advice.textContent = sizeMb >= 100
      ? `大文件模式（${sizeMb.toFixed(1)} MB）：建议使用电脑 Chrome/Edge。转换器只输出角色、私聊/群聊、世界书、用户信息、空间动态和 API 设置；贴纸库、外观、钱包、游戏、阅读等大区不会写入 Float。`
      : "已识别为 ePhone Legacy JSON。兔K机、330 等互通版本会按同名核心数据表自动匹配，缺失模块将安全跳过。";
  } else {
    advice.textContent = sizeMb >= 100
      ? `已启用大文件模式（${sizeMb.toFixed(1)} MB）：只匹配转换所需模块。建议先在原应用清理音频、壁纸、贴纸、图片缓存、地图缓存、小说及不用的应用数据；浏览器内存不足时仍可能失败。`
      : "文件大小正常。转换器只生成已选择的核心数据，缓存和不支持的应用数据不会写入结果。";
  }
});

convertButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  if (direction === "toNuojiji" && !window.confirm(`Float → 糯叽机转换注意事项

1. 因糯叽机是非开源项目，目前只能转换角色核心相关数据：角色卡、角色私聊消息、此时此刻剧情、世界书、用户信息、朋友圈和 API 设置。Float 群聊、角色记忆及小红书/论坛不转换。

2. 导入后请检查角色卡性别。若角色列表暂时没有显示消息，请进入通讯录并点击对应好友查看。角色记忆目前无法可靠转换，请根据原有聊天内容手动总结。

是否继续转换？`)) return;

  busy(true);
  progress.hidden = false;
  bar.style.width = "3%";
  log.textContent = direction === "ephoneToFloat"
    ? "正在读取并识别 ePhone 互通备份…"
    : "正在读取并识别备份…";

  let worker;
  try {
    worker = new Worker(new URL("./worker.js?v=8", import.meta.url), { type: "module" });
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
      $("#space").replaceChildren(...data.names.map((name, i) => new Option(name, String(i))));
      $("#spacePicker").hidden = false;
      log.textContent = "请选择一个空间或账号，再点开始转换。Float 仅按账号筛选聊天和动态，其他资料为共享。";
      busy(false);
      worker.terminate();
    }
    if (data.type === "done") {
      const blob = new Blob([data.buffer], {
        type: data.filename.endsWith(".gz") ? "application/gzip" : "application/zip",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = data.filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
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

  worker.onerror = event => {
    log.textContent = `转换失败：${event.message || "Worker 未能启动或浏览器内存不足"}`;
    busy(false);
    worker.terminate();
  };

  try {
    if (isSully()) {
      worker.postMessage({ file: selectedFile, direction, space: $("#spacePicker").hidden ? null : Number($("#space").value) });
      return;
    }
    const buffer = await selectedFile.arrayBuffer();
    worker.postMessage({
      buffer,
      direction,
      options: {
        storyMode: storyMode.value,
        keyMode: $("#keyMode").value,
        stripStatus: $("#stripStatus").checked,
        includeForum: direction === "toFloat" && $("#includeForum").checked,
        largeMode: selectedFile.size >= 100 * 1048576,
      },
    }, [buffer]);
  } catch (error) {
    log.textContent = `转换失败：${error instanceof Error ? error.message : String(error)}`;
    busy(false);
    worker.terminate();
  }
});

switchDirection("floatToSully");
