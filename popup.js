/**
 * @copyright Tomda (https://www.tomda.top)
 * @copyright UIED技术团队 (https://fsuied.com)
 * @author UIED技术团队
 * @createDate 2026-04-15
 */

const LOCALE_STORAGE_KEY = "vibe_selector_locale";
const DEFAULT_LOCALE = "zh-CN";
const SUPPORTED_LOCALES = ["zh-CN", "en-US"];

const I18N = {
  "zh-CN": {
    appTitle: "Vibe Coding Selector",
    desc: "输入提示词与复制 Prompt 在页面工具条中完成。",
    btnOpenAndPick: "开启并选择",
    btnOpenOnly: "仅显示工具条",
    btnToggle: "切换选择",
    btnClose: "关闭工具条",
    btnStartPick: "开始选择",
    btnStopPick: "停止选择",
    statusConnecting: "正在连接当前页面...",
    statusUnsupported: "当前页不可操作（如 chrome:// 页面）。",
    statusToolbarShown: "工具条已显示",
    statusToolbarHidden: "工具条未显示",
    statusPickerOn: "选择中",
    statusPickerOff: "未选择",
    statusLine: "{toolbar}｜{picker}｜已选 {count} 项",
    toastOpenAndPickSuccess: "已开启页面工具条并进入选择模式。",
    toastOpenOnlySuccess: "已显示页面工具条。",
    toastToggleOn: "已进入选择模式。",
    toastToggleOff: "已退出选择模式。",
    toastCloseSuccess: "已关闭页面工具条。",
    toastConnected: "已连接当前页面。",
    toastLocaleSwitchedZh: "已切换为中文界面。",
    toastLocaleSwitchedEn: "已切换为英文界面。",
    toastOpenFailedPrefix: "开启失败",
    toastShowFailedPrefix: "显示失败",
    toastToggleFailedPrefix: "切换失败",
    toastCloseFailedPrefix: "关闭失败",
    toastUnsupportedPrefix: "当前页面不支持",
    toastInitFailedPrefix: "初始化失败",
    errorRestrictedInject: "该页面为浏览器受限页面，无法注入扩展脚本",
    errorNoScripting: "浏览器不支持脚本注入能力",
    errorRestrictedUseHttp: "该页面受 Chrome 安全策略限制，请在普通网页（http/https）使用",
    errorTabMissing: "未找到可操作标签页",
    errorStateUnavailable: "无法获取页面状态，请刷新后重试",
    errorOpenToolbarFailed: "打开工具条失败",
    errorShowToolbarFailed: "显示工具条失败",
    errorTogglePickerFailed: "切换选择状态失败",
    errorHideToolbarFailed: "关闭工具条失败",
    errorUnknown: "未知错误"
  },
  "en-US": {
    appTitle: "Vibe Coding Selector",
    desc: "Enter prompts and copy generated instructions in the page toolbar.",
    btnOpenAndPick: "Open & Pick",
    btnOpenOnly: "Show Toolbar",
    btnToggle: "Toggle Picker",
    btnClose: "Hide Toolbar",
    btnStartPick: "Start Picking",
    btnStopPick: "Stop Picking",
    statusConnecting: "Connecting to current page...",
    statusUnsupported: "This page cannot be operated (e.g. chrome:// pages).",
    statusToolbarShown: "Toolbar shown",
    statusToolbarHidden: "Toolbar hidden",
    statusPickerOn: "Picking",
    statusPickerOff: "Idle",
    statusLine: "{toolbar} | {picker} | {count} selected",
    toastOpenAndPickSuccess: "Toolbar is open and picker mode is enabled.",
    toastOpenOnlySuccess: "Toolbar is now visible.",
    toastToggleOn: "Picker mode enabled.",
    toastToggleOff: "Picker mode disabled.",
    toastCloseSuccess: "Toolbar hidden.",
    toastConnected: "Connected to current page.",
    toastLocaleSwitchedZh: "Switched to Chinese UI.",
    toastLocaleSwitchedEn: "Switched to English UI.",
    toastOpenFailedPrefix: "Open failed",
    toastShowFailedPrefix: "Show failed",
    toastToggleFailedPrefix: "Toggle failed",
    toastCloseFailedPrefix: "Hide failed",
    toastUnsupportedPrefix: "Current page is unsupported",
    toastInitFailedPrefix: "Initialization failed",
    errorRestrictedInject: "This page is restricted by browser policy; script injection is blocked.",
    errorNoScripting: "This browser does not support script injection.",
    errorRestrictedUseHttp: "Restricted by Chrome policy. Please use a regular http/https page.",
    errorTabMissing: "No operable tab found.",
    errorStateUnavailable: "Failed to load page state. Please refresh and try again.",
    errorOpenToolbarFailed: "Failed to open toolbar.",
    errorShowToolbarFailed: "Failed to show toolbar.",
    errorTogglePickerFailed: "Failed to toggle picker.",
    errorHideToolbarFailed: "Failed to hide toolbar.",
    errorUnknown: "Unknown error"
  }
};

const state = {
  tabId: null,
  tabUrl: "",
  pickerEnabled: false,
  toolbarVisible: false,
  itemsCount: 0,
  tabChecked: false
};

let currentLocale = DEFAULT_LOCALE;

const dom = {
  popupDot: document.getElementById("popupDot"),
  titleText: document.getElementById("titleText"),
  statusText: document.getElementById("statusText"),
  toastText: document.getElementById("toastText"),
  descText: document.getElementById("descText"),
  openAndPickBtn: document.getElementById("openAndPickBtn"),
  openOnlyBtn: document.getElementById("openOnlyBtn"),
  togglePickBtn: document.getElementById("togglePickBtn"),
  closeToolbarBtn: document.getElementById("closeToolbarBtn"),
  localeZhBtn: document.getElementById("localeZhBtn"),
  localeEnBtn: document.getElementById("localeEnBtn")
};

/**
 * 判断是否为支持的语言编码。
 * @param {string} locale 语言编码
 * @returns {boolean}
 */
function isSupportedLocale(locale) {
  return SUPPORTED_LOCALES.includes(locale);
}

/**
 * 将模板中的变量占位符替换为实际值。
 * @param {string} template 模板文本
 * @param {Record<string, string|number>} replacements 替换字典
 * @returns {string}
 */
function formatText(template, replacements = {}) {
  return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key) => {
    if (key in replacements) {
      return String(replacements[key]);
    }
    return `{${key}}`;
  });
}

/**
 * 获取当前语言文本。
 * @param {string} key 文案键
 * @param {Record<string, string|number>} replacements 模板变量
 * @returns {string}
 */
function t(key, replacements) {
  const localePack = I18N[currentLocale] || I18N[DEFAULT_LOCALE];
  const fallbackPack = I18N[DEFAULT_LOCALE];
  const template = localePack[key] || fallbackPack[key] || key;
  return formatText(template, replacements);
}

/**
 * 获取当前语言适配的分隔符。
 * @returns {string}
 */
function getLocaleSeparator() {
  return currentLocale === "en-US" ? ": " : "：";
}

/**
 * 将错误对象映射为当前语言可读文案。
 * @param {any} error 错误对象
 * @returns {string}
 */
function resolveErrorMessage(error) {
  const code = error && (error.code || error.message);
  switch (code) {
    case "restricted_page_injection":
      return t("errorRestrictedInject");
    case "no_scripting_api":
      return t("errorNoScripting");
    case "restricted_page_use_http":
      return t("errorRestrictedUseHttp");
    case "tab_id_missing":
      return t("errorTabMissing");
    case "state_unavailable":
      return t("errorStateUnavailable");
    case "open_toolbar_failed":
      return t("errorOpenToolbarFailed");
    case "show_toolbar_failed":
      return t("errorShowToolbarFailed");
    case "toggle_picker_failed":
      return t("errorTogglePickerFailed");
    case "hide_toolbar_failed":
      return t("errorHideToolbarFailed");
    default:
      return error && error.message ? error.message : t("errorUnknown");
  }
}

/**
 * 从本地存储读取语言设置。
 * @returns {Promise<void>}
 */
async function loadLocaleFromStorage() {
  try {
    const result = await chrome.storage.local.get([LOCALE_STORAGE_KEY]);
    const locale = result && result[LOCALE_STORAGE_KEY];
    if (isSupportedLocale(locale)) {
      currentLocale = locale;
    }
  } catch (_error) {
    currentLocale = DEFAULT_LOCALE;
  }
}

/**
 * 将语言设置写入本地存储。
 * @param {string} locale 语言编码
 * @returns {Promise<void>}
 */
async function saveLocaleToStorage(locale) {
  try {
    await chrome.storage.local.set({
      [LOCALE_STORAGE_KEY]: locale
    });
  } catch (_error) {
    // 忽略存储失败，不影响当前界面使用。
  }
}

/**
 * 显示提示文案。
 * @param {string} text 提示文本
 * @param {boolean} isError 是否错误提示
 */
function setToast(text, isError = false) {
  dom.toastText.textContent = text;
  dom.toastText.className = isError ? "toast error" : "toast";
}

/**
 * 设置 Logo 外圈状态色，保留黑底箭头视觉。
 * @param {string} color 外圈颜色值
 */
function setPopupDotState(color) {
  if (!dom.popupDot) {
    return;
  }
  dom.popupDot.style.boxShadow = `inset 0 0 0 1px rgba(255, 255, 255, 0.16), 0 0 0 1px ${color}`;
}

/**
 * 刷新语言切换按钮状态。
 */
function renderLocaleSwitch() {
  if (dom.localeZhBtn) {
    dom.localeZhBtn.classList.toggle("is-active", currentLocale === "zh-CN");
  }
  if (dom.localeEnBtn) {
    dom.localeEnBtn.classList.toggle("is-active", currentLocale === "en-US");
  }
}

/**
 * 根据当前语言刷新弹窗静态文案。
 */
function applyLocaleToPopup() {
  document.documentElement.lang = currentLocale === "en-US" ? "en" : "zh-CN";
  if (dom.titleText) {
    dom.titleText.textContent = t("appTitle");
  }
  if (dom.descText) {
    dom.descText.textContent = t("desc");
  }
  if (dom.openAndPickBtn) {
    dom.openAndPickBtn.textContent = t("btnOpenAndPick");
  }
  if (dom.openOnlyBtn) {
    dom.openOnlyBtn.textContent = t("btnOpenOnly");
  }
  if (dom.togglePickBtn) {
    dom.togglePickBtn.textContent = t("btnToggle");
  }
  if (dom.closeToolbarBtn) {
    dom.closeToolbarBtn.textContent = t("btnClose");
  }
  renderLocaleSwitch();
  renderStatus();
}

/**
 * 切换界面语言并同步到内容脚本。
 * @param {string} nextLocale 目标语言
 * @param {{syncContent?:boolean,showToast?:boolean}} options 行为选项
 * @returns {Promise<void>}
 */
async function setLocale(nextLocale, options = {}) {
  const { syncContent = true, showToast = true } = options;
  if (!isSupportedLocale(nextLocale) || nextLocale === currentLocale) {
    return;
  }
  currentLocale = nextLocale;
  applyLocaleToPopup();
  await saveLocaleToStorage(currentLocale);

  if (syncContent) {
    try {
      await syncLocaleToContent();
    } catch (_error) {
      // 内容脚本可能尚未注入，不阻断弹窗语言切换。
    }
  }

  if (showToast) {
    setToast(currentLocale === "zh-CN" ? t("toastLocaleSwitchedZh") : t("toastLocaleSwitchedEn"));
  }
}

/**
 * 刷新弹窗状态显示。
 */
function renderStatus() {
  if (!state.tabChecked) {
    dom.statusText.textContent = t("statusConnecting");
    setPopupDotState("#9ca3af");
    dom.openAndPickBtn.disabled = true;
    dom.openOnlyBtn.disabled = true;
    dom.togglePickBtn.disabled = true;
    dom.closeToolbarBtn.disabled = true;
    return;
  }

  if (state.tabId == null) {
    dom.statusText.textContent = t("statusUnsupported");
    setPopupDotState("#ef4444");
    dom.openAndPickBtn.disabled = true;
    dom.openOnlyBtn.disabled = true;
    dom.togglePickBtn.disabled = true;
    dom.closeToolbarBtn.disabled = true;
    return;
  }

  const toolbarText = state.toolbarVisible ? t("statusToolbarShown") : t("statusToolbarHidden");
  const pickerText = state.pickerEnabled ? t("statusPickerOn") : t("statusPickerOff");
  dom.statusText.textContent = t("statusLine", {
    toolbar: toolbarText,
    picker: pickerText,
    count: state.itemsCount
  });

  if (!state.toolbarVisible) {
    setPopupDotState("#9ca3af");
  } else {
    setPopupDotState(state.pickerEnabled ? "#4ade80" : "#f59e0b");
  }

  dom.openAndPickBtn.disabled = false;
  dom.openOnlyBtn.disabled = false;
  dom.togglePickBtn.disabled = false;
  dom.closeToolbarBtn.disabled = false;
  dom.togglePickBtn.textContent = state.pickerEnabled ? t("btnStopPick") : t("btnStartPick");
}

/**
 * 判断 URL 是否属于浏览器限制页面（不可注入扩展脚本）。
 * @param {string} url 页面 URL
 * @returns {boolean}
 */
function isRestrictedPageUrl(url) {
  if (!url) {
    return true;
  }
  const blockedSchemes = [
    "chrome://",
    "chrome-extension://",
    "devtools://",
    "about:",
    "view-source:",
    "edge://"
  ];
  if (blockedSchemes.some((prefix) => url.startsWith(prefix))) {
    return true;
  }
  if (url.startsWith("https://chrome.google.com/webstore")) {
    return true;
  }
  return false;
}

/**
 * 获取当前激活标签页。
 * @returns {Promise<chrome.tabs.Tab|null>}
 */
async function getActiveTab() {
  const tabs = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  return tabs && tabs.length ? tabs[0] : null;
}

/**
 * 向内容脚本发送消息。
 * @param {object} message 消息内容
 * @returns {Promise<any>}
 */
function sendToContent(message) {
  return new Promise((resolve, reject) => {
    if (state.tabId == null) {
      reject(new Error("tab_id_missing"));
      return;
    }
    chrome.tabs.sendMessage(state.tabId, message, (response) => {
      const lastError = chrome.runtime.lastError;
      if (lastError) {
        reject(new Error(lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

/**
 * 确保当前页面已可接收内容脚本消息。
 * 先探测消息通道，失败时自动尝试注入 content.js。
 */
async function ensureContentReady() {
  if (state.tabId == null) {
    throw new Error("tab_id_missing");
  }

  try {
    await sendToContent({ type: "GET_STATE" });
    return;
  } catch (_error) {
    if (isRestrictedPageUrl(state.tabUrl)) {
      throw new Error("restricted_page_injection");
    }
    if (!chrome.scripting || typeof chrome.scripting.executeScript !== "function") {
      throw new Error("no_scripting_api");
    }
    await chrome.scripting.executeScript({
      target: { tabId: state.tabId },
      files: ["content.js"]
    });
    await sendToContent({ type: "GET_STATE" });
  }
}

/**
 * 将语言同步到当前页面内容脚本。
 * @returns {Promise<void>}
 */
async function syncLocaleToContent() {
  if (state.tabId == null) {
    return;
  }
  await ensureContentReady();
  const response = await sendToContent({
    type: "SET_LOCALE",
    locale: currentLocale
  });
  if (response && response.ok) {
    applyPayload(response.payload);
  }
}

/**
 * 更新本地状态并刷新 UI。
 * @param {any} payload 内容脚本返回状态
 */
function applyPayload(payload) {
  state.pickerEnabled = Boolean(payload && payload.pickerEnabled);
  state.toolbarVisible = Boolean(payload && payload.toolbarVisible);
  state.itemsCount = Array.isArray(payload && payload.items) ? payload.items.length : 0;

  const payloadLocale = payload && payload.locale;
  if (isSupportedLocale(payloadLocale) && payloadLocale !== currentLocale) {
    currentLocale = payloadLocale;
    applyLocaleToPopup();
    return;
  }
  renderStatus();
}

/**
 * 刷新页面状态。
 */
async function refreshState() {
  await ensureContentReady();
  const response = await sendToContent({ type: "GET_STATE" });
  if (!response || !response.ok) {
    throw new Error("state_unavailable");
  }
  applyPayload(response.payload);
}

/**
 * 显示页面工具条并开启选择模式。
 */
async function openToolbarAndPick() {
  await ensureContentReady();
  const response = await sendToContent({ type: "SHOW_TOOLBAR", enablePicker: true });
  if (!response || !response.ok) {
    throw new Error("open_toolbar_failed");
  }
  applyPayload(response.payload);
}

/**
 * 显示页面工具条但不进入选择模式。
 */
async function openToolbarOnly() {
  await ensureContentReady();
  const response = await sendToContent({ type: "SHOW_TOOLBAR", enablePicker: false });
  if (!response || !response.ok) {
    throw new Error("show_toolbar_failed");
  }
  applyPayload(response.payload);
}

/**
 * 切换当前页面的选择模式状态。
 */
async function togglePicker() {
  await ensureContentReady();
  const response = await sendToContent({
    type: "SET_PICKER",
    enabled: !state.pickerEnabled
  });
  if (!response || !response.ok) {
    throw new Error("toggle_picker_failed");
  }
  applyPayload(response.payload);
}

/**
 * 关闭页面工具条。
 */
async function closeToolbar() {
  await ensureContentReady();
  const response = await sendToContent({ type: "HIDE_TOOLBAR" });
  if (!response || !response.ok) {
    throw new Error("hide_toolbar_failed");
  }
  applyPayload(response.payload);
}

/**
 * 绑定弹窗按钮事件。
 */
function bindEvents() {
  dom.openAndPickBtn.addEventListener("click", async () => {
    try {
      await openToolbarAndPick();
      setToast(t("toastOpenAndPickSuccess"));
    } catch (error) {
      setToast(`${t("toastOpenFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
    }
  });

  dom.openOnlyBtn.addEventListener("click", async () => {
    try {
      await openToolbarOnly();
      setToast(t("toastOpenOnlySuccess"));
    } catch (error) {
      setToast(`${t("toastShowFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
    }
  });

  dom.togglePickBtn.addEventListener("click", async () => {
    try {
      await togglePicker();
      setToast(state.pickerEnabled ? t("toastToggleOn") : t("toastToggleOff"));
    } catch (error) {
      setToast(`${t("toastToggleFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
    }
  });

  dom.closeToolbarBtn.addEventListener("click", async () => {
    try {
      await closeToolbar();
      setToast(t("toastCloseSuccess"));
    } catch (error) {
      setToast(`${t("toastCloseFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
    }
  });

  if (dom.localeZhBtn) {
    dom.localeZhBtn.addEventListener("click", () => {
      setLocale("zh-CN").catch((error) => {
        setToast(`${t("toastInitFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
      });
    });
  }

  if (dom.localeEnBtn) {
    dom.localeEnBtn.addEventListener("click", () => {
      setLocale("en-US").catch((error) => {
        setToast(`${t("toastInitFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
      });
    });
  }
}

/**
 * 初始化弹窗逻辑。
 */
async function initPopup() {
  await loadLocaleFromStorage();
  applyLocaleToPopup();
  bindEvents();
  renderStatus();

  const tab = await getActiveTab();
  state.tabChecked = true;

  if (!tab || typeof tab.id !== "number") {
    renderStatus();
    return;
  }
  state.tabId = tab.id;
  state.tabUrl = typeof tab.url === "string" ? tab.url : "";

  try {
    if (isRestrictedPageUrl(state.tabUrl)) {
      throw new Error("restricted_page_use_http");
    }
    await refreshState();
    await syncLocaleToContent();
    setToast(t("toastConnected"));
  } catch (error) {
    setToast(`${t("toastUnsupportedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initPopup().catch((error) => {
    setToast(`${t("toastInitFailedPrefix")}${getLocaleSeparator()}${resolveErrorMessage(error)}`, true);
  });
});
