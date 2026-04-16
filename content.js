/**
 * @copyright Tomda (https://www.tomda.top)
 * @copyright UIED技术团队 (https://fsuied.com)
 * @author UIED技术团队
 * @createDate 2026-04-15
 */

const SELECTOR_OVERLAY_ID = "__selector_prompt_overlay__";
const SELECTOR_TOOLBAR_ID = "__selector_prompt_toolbar__";
const SELECTOR_STYLE_ID = "__selector_prompt_style__";
const LOCALE_STORAGE_KEY = "vibe_selector_locale";
const DEFAULT_LOCALE = "zh-CN";
const SUPPORTED_LOCALES = ["zh-CN", "en-US"];

const I18N = {
  "zh-CN": {
    statusInitializing: "初始化中...",
    statusSelecting: "选择中 · 已选 {count} 项",
    statusPaused: "已暂停 · 已选 {count} 项",
    toggleStart: "开始",
    togglePause: "暂停",
    togglePickerTitle: "切换选择状态",
    closeTitle: "关闭",
    promptLabel: "全局要求",
    promptPlaceholder: "例如：整体风格更极简，主色改为 #1677ff，保留原有布局结构",
    clearButton: "清空",
    copyPromptButton: "复制整组提示词",
    emptyText: "暂无已选元素，点击“开始选择”后直接点页面元素即可。",
    itemTitle: "元素 {index}",
    itemCopy: "复制提示词",
    itemRemove: "删除",
    selectorPrefix: "选择器",
    summaryPrefix: "摘要",
    summaryEmpty: "无文本",
    notePlaceholder: "填写修改要求，例如：主色改为品牌蓝",
    toastCopyFailedPrefix: "复制失败",
    toastCleared: "已清空已选元素。",
    toastRemoved: "已删除该元素。",
    toastItemExists: "该元素已存在，已置顶。",
    toastItemAdded: "已添加元素，当前共 {count} 项。",
    toastEscExit: "已退出选择模式。",
    toastPickerEnabled: "选择模式已开启，直接点击页面元素即可。",
    toastItemMissing: "该元素不存在，可能已被删除。",
    toastSingleCopied: "复制成功，已复制元素 {index} 的提示词。",
    toastNeedSelect: "请先至少选择一个元素。",
    toastCopiedBatch: "复制成功，已复制 {count} 项。",
    promptIntro: "你是一名资深前端工程师，请按以下元素清单修改页面。",
    promptTargetPage: "目标页面：{url}",
    promptGlobal: "全局要求：",
    promptEmpty: "（未填写）",
    promptChecklist: "修改清单：",
    promptItem: "{index}. 元素",
    promptSelector: "- 选择器：{value}",
    promptSummary: "- 文本摘要：{value}",
    promptRequirement: "- 修改要求：{value}",
    promptRequirementEmpty: "（未填写，需结合上下文给出合理优化）",
    promptOutput: "输出要求：",
    promptOutputRule1: "1. 先给出修改后的完整代码片段。",
    promptOutputRule2: "2. 再简要说明每项修改对应关系。"
  },
  "en-US": {
    statusInitializing: "Initializing...",
    statusSelecting: "Picking · {count} selected",
    statusPaused: "Paused · {count} selected",
    toggleStart: "Start",
    togglePause: "Pause",
    togglePickerTitle: "Toggle picker status",
    closeTitle: "Close",
    promptLabel: "GLOBAL INSTRUCTION",
    promptPlaceholder: "Example: simplify visual style, switch primary color to #1677ff, keep current layout structure",
    clearButton: "Clear",
    copyPromptButton: "Copy All Prompts",
    emptyText: "No elements selected yet. Click \"Start\" and pick elements on the page.",
    itemTitle: "Element {index}",
    itemCopy: "Copy Prompt",
    itemRemove: "Delete",
    selectorPrefix: "Selector",
    summaryPrefix: "Summary",
    summaryEmpty: "No text",
    notePlaceholder: "Describe requested change, e.g. switch primary color to brand blue",
    toastCopyFailedPrefix: "Copy failed",
    toastCleared: "Selected elements cleared.",
    toastRemoved: "Element removed.",
    toastItemExists: "Element already exists and was moved to top.",
    toastItemAdded: "Element added. Total {count}.",
    toastEscExit: "Picker mode disabled.",
    toastPickerEnabled: "Picker mode enabled. Click any page element to add it.",
    toastItemMissing: "Element not found. It may have been removed.",
    toastSingleCopied: "Copied prompt for element {index}.",
    toastNeedSelect: "Please select at least one element first.",
    toastCopiedBatch: "Copied {count} items.",
    promptIntro: "You are a senior frontend engineer. Please modify the page using the element checklist below.",
    promptTargetPage: "Target page: {url}",
    promptGlobal: "Global instruction:",
    promptEmpty: "(not provided)",
    promptChecklist: "Checklist:",
    promptItem: "{index}. Element",
    promptSelector: "- Selector: {value}",
    promptSummary: "- Text summary: {value}",
    promptRequirement: "- Change request: {value}",
    promptRequirementEmpty: "(not provided; infer and optimize reasonably based on context)",
    promptOutput: "Output requirements:",
    promptOutputRule1: "1. Provide the full updated code snippet first.",
    promptOutputRule2: "2. Then briefly map each change to checklist items."
  }
};

let pickerEnabled = false;
let toolbarVisible = false;
let selectedItems = [];
let globalPromptText = "";
let hoverElement = null;
let overlayElement = null;
let toolbarElement = null;
let toastTimer = null;
let toolbarRefs = null;
let currentLocale = DEFAULT_LOCALE;
let draggingToolbar = false;
let dragStartX = 0;
let dragStartY = 0;
let dragOriginLeft = 0;
let dragOriginTop = 0;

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
 * 获取当前语言文案。
 * @param {string} key 文案键
 * @param {Record<string, string|number>} replacements 模板变量
 * @returns {string}
 */
function getLocaleText(key, replacements) {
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
 * 获取工具条底部版权 HTML。
 * @returns {string}
 */
function getToolbarFooterHtml() {
  if (currentLocale === "en-US") {
    return '© <a href="https://tomda.top/" target="_blank" rel="noopener noreferrer">Tomda</a> · <a href="https://fsuied.com/" target="_blank" rel="noopener noreferrer">Vibe Coding Community</a> · <a href="https://www.uied.cn/" target="_blank" rel="noopener noreferrer">AI Learning</a>';
  }
  return '© <a href="https://tomda.top/" target="_blank" rel="noopener noreferrer">Tomda</a> · <a href="https://fsuied.com/" target="_blank" rel="noopener noreferrer">Vibe Coding社区</a> · <a href="https://www.uied.cn/" target="_blank" rel="noopener noreferrer">AI学习</a>';
}

/**
 * 从本地存储读取语言设置并刷新工具条文案。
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
  applyLocaleToToolbar();
  renderToolbar();
}

/**
 * 将工具条静态文案更新为当前语言。
 */
function applyLocaleToToolbar() {
  if (!toolbarRefs) {
    return;
  }
  toolbarRefs.status.textContent = getLocaleText("statusInitializing");
  toolbarRefs.togglePickerBtn.title = getLocaleText("togglePickerTitle");
  toolbarRefs.closeBtn.title = getLocaleText("closeTitle");
  toolbarRefs.promptLabel.textContent = getLocaleText("promptLabel");
  toolbarRefs.globalPromptInput.placeholder = getLocaleText("promptPlaceholder");
  toolbarRefs.clearBtn.textContent = getLocaleText("clearButton");
  toolbarRefs.copyBtn.textContent = getLocaleText("copyPromptButton");
  toolbarRefs.footer.innerHTML = getToolbarFooterHtml();
}

/**
 * 根据当前状态刷新页面根节点鼠标光标。
 * 拖拽优先级高于选择模式，避免出现光标冲突。
 */
function applyDocumentCursorStyle() {
  if (draggingToolbar) {
    document.documentElement.style.cursor = "grabbing";
    return;
  }
  if (pickerEnabled) {
    document.documentElement.style.cursor = "crosshair";
    return;
  }
  document.documentElement.style.cursor = "";
}

/**
 * 将数值限制在指定区间内。
 * @param {number} value 原始值
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number}
 */
function clampValue(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * 创建并注入工具条样式。
 */
function ensureToolbarStyle() {
  if (document.getElementById(SELECTOR_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = SELECTOR_STYLE_ID;
  style.textContent = `
    #${SELECTOR_TOOLBAR_ID} {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 320px;
      max-height: calc(100vh - 24px);
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.09);
      border-radius: 12px;
      box-shadow:
        0 0 0 1px rgba(0, 0, 0, 0.03),
        0 4px 6px -1px rgba(0, 0, 0, 0.06),
        0 16px 32px -4px rgba(0, 0, 0, 0.11);
      z-index: 2147483646;
      color: #1a1a1a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
      overflow: hidden;
      user-select: none;
    }
    #${SELECTOR_TOOLBAR_ID}.spc-hidden {
      display: none;
    }
    #${SELECTOR_TOOLBAR_ID} * {
      box-sizing: border-box;
      font-family: inherit;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-header {
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 0 6px 0 10px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
      background: #ffffff;
      cursor: grab;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-header:active {
      cursor: grabbing;
    }
    #${SELECTOR_TOOLBAR_ID}.spc-dragging .spc-header {
      cursor: grabbing;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-title-wrap {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      flex: 1;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #4ade80;
      flex-shrink: 0;
      transition: background 180ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-title {
      margin: 0;
      display: none;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-status {
      margin: 0;
      font-size: 11px;
      font-weight: 500;
      color: #9ca3af;
      letter-spacing: 0.02em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-panel-actions {
      display: flex;
      align-items: center;
      gap: 1px;
      flex-shrink: 0;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-panel-btn {
      border: none;
      height: 22px;
      border-radius: 4px;
      color: #9ca3af;
      background: transparent;
      cursor: pointer;
      font-size: 11px;
      line-height: 1;
      padding: 0 8px;
      transition: background 100ms, color 100ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-panel-btn:hover {
      color: #333333;
      background: rgba(0, 0, 0, 0.06);
    }
    #${SELECTOR_TOOLBAR_ID} .spc-panel-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-panel-btn-close {
      width: 22px;
      padding: 0;
      font-size: 14px;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-panel-body {
      display: flex;
      flex-direction: column;
      min-height: 0;
      padding-bottom: 8px;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 0 8px;
      margin-top: 8px;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-btn {
      appearance: none;
      border: 1px solid #e0e0e0;
      border-radius: 999px;
      background: #ffffff;
      color: #6b7280;
      font-size: 10px;
      font-weight: 600;
      height: 28px;
      padding: 0 12px;
      cursor: pointer;
      transition: color 100ms, border-color 100ms, background 100ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-btn:hover:not(:disabled) {
      color: #111827;
      border-color: #cdd3dd;
      background: #f5f5f5;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-prompt-wrap {
      padding: 8px 10px 6px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
      display: grid;
      gap: 4px;
      background: #ffffff;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-prompt-label {
      margin: 0;
      font-size: 10px;
      color: #999999;
      letter-spacing: 0.03em;
      line-height: 1.2;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-prompt-input {
      width: 100%;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 7px 8px;
      min-height: 60px;
      resize: vertical;
      outline: none;
      font-size: 12px;
      color: #1a1a1a;
      background: #fafafa;
      line-height: 1.45;
      transition: border-color 150ms, background 150ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-prompt-input:focus {
      border-color: #111111;
      background: #ffffff;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-toast {
      min-height: 16px;
      font-size: 10px;
      color: #999999;
      padding: 2px 10px 0;
      line-height: 1.3;
      order: 5;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-toast.spc-error {
      color: #dc2626;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-list {
      padding: 8px 10px 2px;
      overflow: auto;
      max-height: 230px;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-empty {
      border: 1px dashed #d9d9d9;
      border-radius: 8px;
      padding: 12px 8px;
      text-align: center;
      font-size: 11px;
      color: #9ca3af;
      background: #ffffff;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item {
      border: 1px solid #e8e8e8;
      border-radius: 10px;
      padding: 8px;
      margin-bottom: 6px;
      background: #fafafa;
      display: grid;
      gap: 4px;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      min-height: 24px;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-title {
      font-size: 11px;
      color: #666666;
      font-weight: 600;
      line-height: 1;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-head-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-copy {
      appearance: none;
      border: 1px solid #d9dde6;
      height: 22px;
      padding: 0 8px;
      border-radius: 999px;
      background: #ffffff;
      color: #4b5563;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: pointer;
      transition: color 100ms, border-color 100ms, background 100ms, transform 80ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-copy:hover {
      color: #111827;
      border-color: #c6ccd8;
      background: #f9fafb;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-copy:active {
      transform: scale(0.98);
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-remove {
      border: none;
      padding: 0;
      margin: 0;
      background: transparent;
      color: #9ca3af;
      font-size: 10px;
      line-height: 1;
      cursor: pointer;
      transition: color 100ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-item-remove:hover {
      color: #374151;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-meta {
      margin: 0;
      font-size: 11px;
      color: #666666;
      line-height: 1.4;
      word-break: break-all;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-note {
      width: 100%;
      border: 1px solid #e0e0e0;
      border-radius: 6px;
      padding: 6px 8px;
      font-size: 11px;
      color: #1a1a1a;
      outline: none;
      background: #ffffff;
      transition: border-color 150ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-note:focus {
      border-color: #111111;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-copy-btn {
      appearance: none;
      border: 1px solid #111111;
      border-radius: 999px;
      background: linear-gradient(180deg, #1f2937 0%, #111111 100%);
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.02em;
      height: 28px;
      padding: 0 14px;
      cursor: pointer;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        0 2px 4px rgba(17, 24, 39, 0.2);
      transition: border-color 120ms, filter 120ms, transform 100ms, box-shadow 120ms;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-copy-btn:hover {
      border-color: #374151;
      filter: brightness(1.04);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.16),
        0 4px 8px rgba(17, 24, 39, 0.24);
    }
    #${SELECTOR_TOOLBAR_ID} .spc-copy-btn:active {
      transform: scale(0.97);
    }
    #${SELECTOR_TOOLBAR_ID} .spc-copy-btn:disabled {
      border-color: #d1d5db;
      background: #e5e7eb;
      color: #aaaaaa;
      cursor: default;
      box-shadow: none;
      filter: none;
      transform: none;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-footer {
      margin-top: 6px;
      padding: 0 10px 0;
      font-size: 10px;
      color: #a3a3a3;
      line-height: 1.5;
      text-align: center;
      background: #ffffff;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-footer a {
      color: #666666;
      text-decoration: none;
    }
    #${SELECTOR_TOOLBAR_ID} .spc-footer a:hover {
      color: #111111;
      text-decoration: underline;
    }
    #${SELECTOR_OVERLAY_ID} {
      position: fixed;
      z-index: 2147483647;
      border: 1.5px dashed rgba(0, 0, 0, 0.22);
      border-radius: 3px;
      background: rgba(0, 0, 0, 0.03);
      pointer-events: none;
      box-sizing: border-box;
      display: none;
    }
  `;
  document.documentElement.appendChild(style);
}

/**
 * 创建元素高亮覆盖层。
 */
function ensureOverlayElement() {
  if (overlayElement && document.documentElement.contains(overlayElement)) {
    return;
  }
  overlayElement = document.createElement("div");
  overlayElement.id = SELECTOR_OVERLAY_ID;
  document.documentElement.appendChild(overlayElement);
}

/**
 * 判断元素是否位于工具条内部。
 * @param {Element|null} target 目标元素
 * @returns {boolean}
 */
function isInsideToolbar(target) {
  if (!(target instanceof Element) || !toolbarElement) {
    return false;
  }
  return Boolean(target.closest(`#${SELECTOR_TOOLBAR_ID}`));
}

/**
 * 渲染工具条中的元素列表。
 */
function renderItemList() {
  if (!toolbarRefs) {
    return;
  }
  const { list } = toolbarRefs;
  const delimiter = getLocaleSeparator();
  list.innerHTML = "";

  if (!selectedItems.length) {
    const empty = document.createElement("div");
    empty.className = "spc-empty";
    empty.textContent = getLocaleText("emptyText");
    list.appendChild(empty);
    return;
  }

  selectedItems.forEach((item, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "spc-item";

    const head = document.createElement("div");
    head.className = "spc-item-head";

    const title = document.createElement("span");
    title.className = "spc-item-title";
    title.textContent = getLocaleText("itemTitle", { index: index + 1 });
    head.appendChild(title);

    const actions = document.createElement("div");
    actions.className = "spc-item-head-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "spc-item-copy";
    copyBtn.dataset.copyId = item.id;
    copyBtn.textContent = getLocaleText("itemCopy");
    actions.appendChild(copyBtn);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "spc-item-remove";
    removeBtn.dataset.removeId = item.id;
    removeBtn.textContent = getLocaleText("itemRemove");
    actions.appendChild(removeBtn);
    head.appendChild(actions);

    const selectorText = document.createElement("p");
    selectorText.className = "spc-meta";
    selectorText.textContent = `${getLocaleText("selectorPrefix")}${delimiter}${item.selector}`;

    const summaryText = document.createElement("p");
    summaryText.className = "spc-meta";
    summaryText.textContent = `${getLocaleText("summaryPrefix")}${delimiter}${item.summary || getLocaleText("summaryEmpty")}`;

    const noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.className = "spc-note";
    noteInput.placeholder = getLocaleText("notePlaceholder");
    noteInput.value = item.note || "";
    noteInput.dataset.noteId = item.id;

    wrapper.appendChild(head);
    wrapper.appendChild(selectorText);
    wrapper.appendChild(summaryText);
    wrapper.appendChild(noteInput);
    list.appendChild(wrapper);
  });
}

/**
 * 刷新工具条顶部状态与按钮文案。
 */
function renderToolbarState() {
  if (!toolbarRefs) {
    return;
  }
  toolbarRefs.status.textContent = pickerEnabled
    ? getLocaleText("statusSelecting", { count: selectedItems.length })
    : getLocaleText("statusPaused", { count: selectedItems.length });
  toolbarRefs.togglePickerBtn.textContent = pickerEnabled ? getLocaleText("togglePause") : getLocaleText("toggleStart");
  if (toolbarRefs.statusDot) {
    toolbarRefs.statusDot.style.background = pickerEnabled ? "#4ade80" : "#9ca3af";
  }
  toolbarRefs.copyBtn.disabled = selectedItems.length === 0;
  toolbarRefs.clearBtn.disabled = selectedItems.length === 0;
}

/**
 * 刷新工具条整体视图。
 */
function renderToolbar() {
  if (!toolbarVisible) {
    return;
  }
  applyLocaleToToolbar();
  renderToolbarState();
  renderItemList();
}

/**
 * 显示工具条提示信息。
 * @param {string} text 提示文本
 * @param {boolean} isError 是否错误提示
 */
function setToast(text, isError = false) {
  if (!toolbarRefs) {
    return;
  }
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }

  toolbarRefs.toast.textContent = text;
  toolbarRefs.toast.className = isError ? "spc-toast spc-error" : "spc-toast";

  if (!text) {
    return;
  }
  toastTimer = window.setTimeout(() => {
    if (!toolbarRefs) {
      return;
    }
    toolbarRefs.toast.textContent = "";
    toolbarRefs.toast.className = "spc-toast";
    toastTimer = null;
  }, 2600);
}

/**
 * 判断目标节点是否允许触发工具条拖拽。
 * 头部空白区域可拖动，按钮与可交互控件不参与拖拽。
 * @param {EventTarget|null} target 事件目标
 * @returns {boolean}
 */
function canStartToolbarDrag(target) {
  if (!(target instanceof Element)) {
    return false;
  }
  return !target.closest("button, input, textarea, select, a, [role='button'], .spc-panel-actions");
}

/**
 * 停止工具条拖拽并清理事件绑定。
 */
function stopToolbarDrag() {
  if (!draggingToolbar) {
    return;
  }
  draggingToolbar = false;
  if (toolbarElement) {
    toolbarElement.classList.remove("spc-dragging");
  }
  document.removeEventListener("mousemove", handleToolbarDragMove, true);
  document.removeEventListener("mouseup", handleToolbarDragEnd, true);
  applyDocumentCursorStyle();
}

/**
 * 处理工具条拖拽开始。
 * @param {MouseEvent} event 鼠标事件
 */
function handleToolbarDragStart(event) {
  if (!toolbarElement || event.button !== 0) {
    return;
  }
  if (!canStartToolbarDrag(event.target)) {
    return;
  }
  const rect = toolbarElement.getBoundingClientRect();
  draggingToolbar = true;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  dragOriginLeft = rect.left;
  dragOriginTop = rect.top;
  toolbarElement.classList.add("spc-dragging");
  document.addEventListener("mousemove", handleToolbarDragMove, true);
  document.addEventListener("mouseup", handleToolbarDragEnd, true);
  applyDocumentCursorStyle();
  event.preventDefault();
  event.stopPropagation();
}

/**
 * 处理工具条拖拽中的鼠标移动。
 * @param {MouseEvent} event 鼠标事件
 */
function handleToolbarDragMove(event) {
  if (!draggingToolbar || !toolbarElement) {
    return;
  }
  const margin = 12;
  const rect = toolbarElement.getBoundingClientRect();
  const toolbarWidth = rect.width || 360;
  const toolbarHeight = rect.height || 420;

  const nextLeftRaw = dragOriginLeft + (event.clientX - dragStartX);
  const nextTopRaw = dragOriginTop + (event.clientY - dragStartY);
  const maxLeft = Math.max(margin, window.innerWidth - toolbarWidth - margin);
  const maxTop = Math.max(margin, window.innerHeight - toolbarHeight - margin);
  const nextLeft = clampValue(nextLeftRaw, margin, maxLeft);
  const nextTop = clampValue(nextTopRaw, margin, maxTop);

  toolbarElement.style.left = `${nextLeft}px`;
  toolbarElement.style.top = `${nextTop}px`;
  toolbarElement.style.right = "auto";
  toolbarElement.style.bottom = "auto";
  event.preventDefault();
}

/**
 * 处理工具条拖拽结束。
 * @param {MouseEvent} event 鼠标事件
 */
function handleToolbarDragEnd(event) {
  stopToolbarDrag();
  if (event) {
    event.preventDefault();
  }
}

/**
 * 创建页面内工具条节点并绑定事件。
 */
function ensureToolbarElement() {
  if (toolbarElement && document.documentElement.contains(toolbarElement)) {
    return;
  }
  ensureToolbarStyle();

  toolbarElement = document.createElement("section");
  toolbarElement.id = SELECTOR_TOOLBAR_ID;
  toolbarElement.className = "spc-hidden";
  toolbarElement.innerHTML = `
    <div class="spc-header">
      <div class="spc-title-wrap">
        <span class="spc-status-dot" data-role="statusDot"></span>
        <p class="spc-title">Vibe Coding Selector</p>
        <p class="spc-status" data-role="status">${getLocaleText("statusInitializing")}</p>
      </div>
      <div class="spc-panel-actions">
        <button type="button" class="spc-panel-btn" data-role="togglePicker" title="${getLocaleText("togglePickerTitle")}">${getLocaleText("togglePause")}</button>
        <button type="button" class="spc-panel-btn spc-panel-btn-close" data-role="close" title="${getLocaleText("closeTitle")}">×</button>
      </div>
    </div>
    <div class="spc-panel-body">
      <div class="spc-prompt-wrap">
        <p class="spc-prompt-label" data-role="promptLabel">${getLocaleText("promptLabel")}</p>
        <textarea class="spc-prompt-input" data-role="globalPrompt" placeholder="${getLocaleText("promptPlaceholder")}"></textarea>
      </div>
      <div class="spc-list" data-role="list"></div>
      <div class="spc-actions">
        <button type="button" class="spc-btn" data-role="clear">${getLocaleText("clearButton")}</button>
        <button type="button" class="spc-copy-btn" data-role="copy">${getLocaleText("copyPromptButton")}</button>
      </div>
      <div class="spc-toast" data-role="toast"></div>
      <div class="spc-footer" data-role="footer">${getToolbarFooterHtml()}</div>
    </div>
  `;
  document.documentElement.appendChild(toolbarElement);

  toolbarRefs = {
    header: toolbarElement.querySelector(".spc-header"),
    statusDot: toolbarElement.querySelector('[data-role="statusDot"]'),
    status: toolbarElement.querySelector('[data-role="status"]'),
    togglePickerBtn: toolbarElement.querySelector('[data-role="togglePicker"]'),
    copyBtn: toolbarElement.querySelector('[data-role="copy"]'),
    clearBtn: toolbarElement.querySelector('[data-role="clear"]'),
    closeBtn: toolbarElement.querySelector('[data-role="close"]'),
    promptLabel: toolbarElement.querySelector('[data-role="promptLabel"]'),
    globalPromptInput: toolbarElement.querySelector('[data-role="globalPrompt"]'),
    list: toolbarElement.querySelector('[data-role="list"]'),
    toast: toolbarElement.querySelector('[data-role="toast"]'),
    footer: toolbarElement.querySelector('[data-role="footer"]')
  };

  applyLocaleToToolbar();

  if (toolbarRefs.header) {
    toolbarRefs.header.addEventListener("mousedown", handleToolbarDragStart);
  }

  toolbarRefs.closeBtn.addEventListener("click", () => {
    setPickerEnabled(false);
    setToolbarVisible(false);
  });

  toolbarRefs.togglePickerBtn.addEventListener("click", () => {
    setPickerEnabled(!pickerEnabled);
    renderToolbar();
  });

  toolbarRefs.copyBtn.addEventListener("click", () => {
    handleCopyPrompt().catch((error) => {
      setToast(`${getLocaleText("toastCopyFailedPrefix")}${getLocaleSeparator()}${error.message}`, true);
    });
  });

  toolbarRefs.clearBtn.addEventListener("click", () => {
    selectedItems = [];
    renderToolbar();
    setToast(getLocaleText("toastCleared"));
  });

  toolbarRefs.globalPromptInput.value = globalPromptText;
  toolbarRefs.globalPromptInput.addEventListener("input", () => {
    globalPromptText = toolbarRefs.globalPromptInput.value || "";
  });

  toolbarRefs.list.addEventListener("input", (event) => {
    const target = event.target instanceof HTMLInputElement ? event.target : null;
    if (!target || !target.dataset.noteId) {
      return;
    }
    updateItemNote(target.dataset.noteId, target.value);
  });

  toolbarRefs.list.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) {
      return;
    }
    const copyBtn = target.closest("[data-copy-id]");
    if (copyBtn) {
      handleCopySingleItem(copyBtn.dataset.copyId).catch((error) => {
        setToast(`${getLocaleText("toastCopyFailedPrefix")}${getLocaleSeparator()}${error.message}`, true);
      });
      return;
    }
    const removeBtn = target.closest("[data-remove-id]");
    if (!removeBtn) {
      return;
    }
    removeItem(removeBtn.dataset.removeId);
    renderToolbar();
  });
}

/**
 * 根据鼠标点击坐标设置工具条位置，并自动避让视口边缘。
 * @param {number} clickX 点击点 X 坐标
 * @param {number} clickY 点击点 Y 坐标
 */
function positionToolbarNearPoint(clickX, clickY) {
  ensureToolbarElement();

  const margin = 12;
  const offset = 14;
  const wasHidden = toolbarElement.classList.contains("spc-hidden");

  if (wasHidden) {
    toolbarElement.classList.remove("spc-hidden");
    toolbarElement.style.visibility = "hidden";
  }

  const rect = toolbarElement.getBoundingClientRect();
  const toolbarWidth = rect.width || 360;
  const toolbarHeight = rect.height || 420;

  let nextLeft = clickX + offset;
  let nextTop = clickY + offset;

  if (nextLeft + toolbarWidth + margin > window.innerWidth) {
    nextLeft = clickX - toolbarWidth - offset;
  }
  if (nextTop + toolbarHeight + margin > window.innerHeight) {
    nextTop = clickY - toolbarHeight - offset;
  }

  const maxLeft = Math.max(margin, window.innerWidth - toolbarWidth - margin);
  const maxTop = Math.max(margin, window.innerHeight - toolbarHeight - margin);
  nextLeft = clampValue(nextLeft, margin, maxLeft);
  nextTop = clampValue(nextTop, margin, maxTop);

  toolbarElement.style.left = `${nextLeft}px`;
  toolbarElement.style.top = `${nextTop}px`;
  toolbarElement.style.right = "auto";
  toolbarElement.style.bottom = "auto";

  if (wasHidden) {
    toolbarElement.style.visibility = "";
    toolbarElement.classList.add("spc-hidden");
  }
}

/**
 * 设置工具条显示状态。
 * @param {boolean} visible 是否显示
 */
function setToolbarVisible(visible) {
  ensureToolbarElement();
  toolbarVisible = Boolean(visible);
  if (!toolbarVisible) {
    stopToolbarDrag();
  }
  toolbarElement.classList.toggle("spc-hidden", !toolbarVisible);
  if (toolbarVisible) {
    renderToolbar();
  }
}

/**
 * 根据目标元素更新高亮位置。
 * @param {Element|null} target 目标元素
 */
function updateOverlayRect(target) {
  if (!overlayElement) {
    return;
  }
  if (!(target instanceof Element)) {
    overlayElement.style.display = "none";
    return;
  }
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    overlayElement.style.display = "none";
    return;
  }
  overlayElement.style.display = "block";
  overlayElement.style.left = `${rect.left}px`;
  overlayElement.style.top = `${rect.top}px`;
  overlayElement.style.width = `${rect.width}px`;
  overlayElement.style.height = `${rect.height}px`;
}

/**
 * 安全转义 CSS 标识符。
 * @param {string} value 原始字符串
 * @returns {string}
 */
function escapeCssIdentifier(value) {
  if (window.CSS && typeof window.CSS.escape === "function") {
    return window.CSS.escape(value);
  }
  return String(value).replace(/[^a-zA-Z0-9\-_]/g, "\\$&");
}

/**
 * 生成稳定的 CSS 选择器。
 * @param {Element} element 目标元素
 * @returns {string}
 */
function buildCssSelector(element) {
  if (!(element instanceof Element)) {
    return "";
  }
  if (element.id) {
    return `#${escapeCssIdentifier(element.id)}`;
  }

  const segments = [];
  let current = element;
  while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.body) {
    const tag = current.tagName.toLowerCase();
    const className = (current.className || "").trim();
    const classSegment = className
      ? "." + className.split(/\s+/).slice(0, 2).map(escapeCssIdentifier).join(".")
      : "";

    const parent = current.parentElement;
    if (!parent) {
      segments.unshift(`${tag}${classSegment}`);
      break;
    }

    const siblings = Array.from(parent.children).filter((node) => node.tagName === current.tagName);
    if (classSegment) {
      segments.unshift(`${tag}${classSegment}`);
    } else if (siblings.length === 1) {
      segments.unshift(tag);
    } else {
      segments.unshift(`${tag}:nth-of-type(${siblings.indexOf(current) + 1})`);
    }
    current = parent;
  }
  if (current === document.body) {
    segments.unshift("body");
  }
  return segments.join(" > ");
}

/**
 * 提取元素文本摘要。
 * @param {Element} element 目标元素
 * @returns {string}
 */
function extractElementSummary(element) {
  if (!(element instanceof Element)) {
    return "";
  }
  const text = (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
  if (text) {
    return text.slice(0, 120);
  }
  return `<${element.tagName.toLowerCase()}>`;
}

/**
 * 添加已选元素，重复元素会自动置顶。
 * @param {Element} element 目标元素
 */
function addSelectedItem(element) {
  const selector = buildCssSelector(element);
  if (!selector) {
    return;
  }
  const existedIndex = selectedItems.findIndex((item) => item.selector === selector);
  if (existedIndex >= 0) {
    const existed = selectedItems[existedIndex];
    selectedItems = [existed, ...selectedItems.filter((item) => item.id !== existed.id)];
    renderToolbar();
    setToast(getLocaleText("toastItemExists"));
    return;
  }
  selectedItems = [
    {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      selector,
      summary: extractElementSummary(element),
      note: ""
    },
    ...selectedItems
  ];
  renderToolbar();
  setToast(getLocaleText("toastItemAdded", { count: selectedItems.length }));
}

/**
 * 处理鼠标移动，实时高亮候选元素。
 * @param {MouseEvent} event 鼠标事件
 */
function handleMouseMove(event) {
  if (!pickerEnabled) {
    return;
  }
  if (draggingToolbar) {
    updateOverlayRect(null);
    return;
  }
  const target = event.target instanceof Element ? event.target : null;
  if (!target || target.id === SELECTOR_OVERLAY_ID || isInsideToolbar(target)) {
    updateOverlayRect(null);
    return;
  }
  hoverElement = target;
  updateOverlayRect(target);
}

/**
 * 处理点击事件，收集元素信息。
 * @param {MouseEvent} event 点击事件
 */
function handleClick(event) {
  if (!pickerEnabled || draggingToolbar) {
    return;
  }
  const target = event.target instanceof Element ? event.target : hoverElement;
  if (!target || target.id === SELECTOR_OVERLAY_ID || isInsideToolbar(target)) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  positionToolbarNearPoint(event.clientX, event.clientY);
  addSelectedItem(target);
}

/**
 * 处理键盘事件，支持 ESC 退出选择模式。
 * @param {KeyboardEvent} event 键盘事件
 */
function handleKeydown(event) {
  if (!pickerEnabled) {
    return;
  }
  if (event.key !== "Escape") {
    return;
  }
  setPickerEnabled(false);
  renderToolbar();
  setToast(getLocaleText("toastEscExit"));
}

/**
 * 设置选择模式状态。
 * @param {boolean} enabled 是否启用选择模式
 */
function setPickerEnabled(enabled) {
  const nextEnabled = Boolean(enabled);
  if (pickerEnabled === nextEnabled) {
    return;
  }
  pickerEnabled = nextEnabled;
  ensureOverlayElement();

  if (pickerEnabled) {
    setToolbarVisible(true);
    document.addEventListener("mousemove", handleMouseMove, true);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("keydown", handleKeydown, true);
    applyDocumentCursorStyle();
    setToast(getLocaleText("toastPickerEnabled"));
  } else {
    document.removeEventListener("mousemove", handleMouseMove, true);
    document.removeEventListener("click", handleClick, true);
    document.removeEventListener("keydown", handleKeydown, true);
    applyDocumentCursorStyle();
    hoverElement = null;
    updateOverlayRect(null);
  }
}

/**
 * 按 ID 更新元素备注。
 * @param {string} itemId 元素 ID
 * @param {string} note 备注内容
 */
function updateItemNote(itemId, note) {
  selectedItems = selectedItems.map((item) =>
    item.id === itemId
      ? {
          ...item,
          note
        }
      : item
  );
}

/**
 * 按 ID 删除元素。
 * @param {string} itemId 元素 ID
 */
function removeItem(itemId) {
  selectedItems = selectedItems.filter((item) => item.id !== itemId);
  setToast(getLocaleText("toastRemoved"));
}

/**
 * 构建复制到剪贴板的 Prompt 文本。
 * @param {Array<{id:string,selector:string,summary:string,note:string}>} items 目标元素列表
 * @returns {string}
 */
function buildPromptTextFromItems(items) {
  const lines = [
    getLocaleText("promptIntro"),
    getLocaleText("promptTargetPage", { url: window.location.href }),
    "",
    getLocaleText("promptGlobal"),
    globalPromptText && globalPromptText.trim() ? globalPromptText.trim() : getLocaleText("promptEmpty"),
    "",
    getLocaleText("promptChecklist")
  ];

  items.forEach((item, index) => {
    lines.push(getLocaleText("promptItem", { index: index + 1 }));
    lines.push(getLocaleText("promptSelector", { value: item.selector }));
    lines.push(getLocaleText("promptSummary", { value: item.summary || getLocaleText("summaryEmpty") }));
    lines.push(
      getLocaleText("promptRequirement", {
        value: item.note && item.note.trim() ? item.note.trim() : getLocaleText("promptRequirementEmpty")
      })
    );
  });

  lines.push("");
  lines.push(getLocaleText("promptOutput"));
  lines.push(getLocaleText("promptOutputRule1"));
  lines.push(getLocaleText("promptOutputRule2"));
  return lines.join("\n");
}

/**
 * 构建整批元素 Prompt 文本。
 * @returns {string}
 */
function buildPromptText() {
  return buildPromptTextFromItems(selectedItems);
}

/**
 * 构建单个元素 Prompt 文本。
 * @param {{id:string,selector:string,summary:string,note:string}} item 目标元素
 * @returns {string}
 */
function buildSingleItemPromptText(item) {
  return buildPromptTextFromItems([item]);
}

/**
 * 将文本写入系统剪贴板。
 * @param {string} text 目标文本
 * @returns {Promise<void>}
 */
async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const success = document.execCommand("copy");
  textarea.remove();
  if (!success) {
    throw new Error("clipboard_unavailable");
  }
}

/**
 * 处理单个元素复制 Prompt 操作。
 * @param {string} itemId 元素 ID
 * @returns {Promise<void>}
 */
async function handleCopySingleItem(itemId) {
  const itemIndex = selectedItems.findIndex((item) => item.id === itemId);
  if (itemIndex < 0) {
    setToast(getLocaleText("toastItemMissing"), true);
    return;
  }
  const item = selectedItems[itemIndex];
  await copyText(buildSingleItemPromptText(item));
  setToast(getLocaleText("toastSingleCopied", { index: itemIndex + 1 }));
}

/**
 * 处理复制 Prompt 操作。
 * @returns {Promise<void>}
 */
async function handleCopyPrompt() {
  if (!selectedItems.length) {
    setToast(getLocaleText("toastNeedSelect"), true);
    return;
  }
  await copyText(buildPromptText());
  setToast(getLocaleText("toastCopiedBatch", { count: selectedItems.length }));
}

/**
 * 处理扩展图标触发的工具条切换。
 */
function toggleToolbarByAction() {
  ensureToolbarElement();
  if (toolbarVisible) {
    setPickerEnabled(false);
    setToolbarVisible(false);
    return;
  }
  setToolbarVisible(true);
  setPickerEnabled(true);
  renderToolbar();
}

/**
 * 获取脚本状态快照。
 * @returns {{pickerEnabled:boolean,toolbarVisible:boolean,items:Array,globalPromptText:string,url:string,locale:string}}
 */
function getStateSnapshot() {
  return {
    pickerEnabled,
    toolbarVisible,
    items: selectedItems,
    globalPromptText,
    url: window.location.href,
    locale: currentLocale
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const type = message && message.type;
  if (type === "SET_LOCALE") {
    const locale = typeof message.locale === "string" ? message.locale : "";
    if (isSupportedLocale(locale)) {
      currentLocale = locale;
      if (toolbarRefs) {
        applyLocaleToToolbar();
      }
      renderToolbar();
    }
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
    return;
  }
  if (type === "SET_GLOBAL_PROMPT") {
    globalPromptText = String(message.text || "");
    if (toolbarRefs && toolbarRefs.globalPromptInput) {
      toolbarRefs.globalPromptInput.value = globalPromptText;
    }
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
    return;
  }
  if (type === "TOGGLE_TOOLBAR") {
    toggleToolbarByAction();
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
    return;
  }
  if (type === "SHOW_TOOLBAR") {
    setToolbarVisible(true);
    if (typeof message.enablePicker === "boolean") {
      setPickerEnabled(message.enablePicker);
    }
    renderToolbar();
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
    return;
  }
  if (type === "HIDE_TOOLBAR") {
    setPickerEnabled(false);
    setToolbarVisible(false);
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
    return;
  }
  if (type === "SET_PICKER") {
    setPickerEnabled(Boolean(message.enabled));
    renderToolbar();
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
    return;
  }
  if (type === "COPY_PROMPT") {
    handleCopyPrompt()
      .then(() => {
        sendResponse({
          ok: true,
          payload: getStateSnapshot()
        });
      })
      .catch((error) => {
        sendResponse({
          ok: false,
          error: error && error.message ? error.message : "copy_failed",
          payload: getStateSnapshot()
        });
      });
    return true;
  }
  if (type === "GET_STATE") {
    sendResponse({
      ok: true,
      payload: getStateSnapshot()
    });
  }
});

loadLocaleFromStorage().catch(() => {
  currentLocale = DEFAULT_LOCALE;
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || !changes[LOCALE_STORAGE_KEY]) {
    return;
  }
  const nextLocale = changes[LOCALE_STORAGE_KEY].newValue;
  if (!isSupportedLocale(nextLocale) || nextLocale === currentLocale) {
    return;
  }
  currentLocale = nextLocale;
  if (toolbarRefs) {
    applyLocaleToToolbar();
  }
  renderToolbar();
});
