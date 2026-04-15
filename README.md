# Vibe Coding Selector（弹窗开启 + 页面工具条版）

> 参考 `oil-oil/selector` 思路实现：扩展弹窗用于“开启/关闭功能”，实际操作在页面内悬浮工具条完成。

## 中文介绍

Vibe Coding Selector 是一个 Chrome 扩展，用于在真实网页中快速选取元素并生成可直接投喂 AI 的前端改造 Prompt。  
你可以通过弹窗开启页面工具条，逐个选择元素、填写修改要求，再按单个元素或整组复制提示词，提高前端协作与 AI 改版效率。

## English Introduction

Vibe Coding Selector is a Chrome extension that helps you pick real DOM elements on any page and generate AI-ready frontend modification prompts.  
Use the popup to open the in-page toolbar, select elements, add change notes, and copy prompts per item or in batch for faster AI-assisted UI iteration.

## 功能

- 通过扩展弹窗开启页面内悬浮工具条
- 支持“开启并选择 / 仅显示工具条 / 关闭工具条”
- 页面工具条支持输入“全局提示词”
- 自动或手动开启选择模式，点击页面元素即可加入清单
- 工具条会跟随页面点击位置智能贴边显示
- 支持为每个元素填写“修改要求”
- 支持每个元素单独复制提示词
- 支持中文 / English 一键切换，弹窗与页面工具条同步生效
- 一键复制 Prompt 到剪贴板，直接喂给 AI
- 支持删除单项、清空清单、`ESC` 退出选择模式

## 本地加载（Mac）

1. 打开 Chrome，进入 `chrome://extensions`
2. 开启右上角“开发者模式”
3. 点击“加载已解压的扩展程序”
4. 选择目录：

```text
/Users/tangxiaoda/Desktop/网站备份/Google plugin/vibe coding
```

## 使用步骤

1. 打开目标网页
2. 点击浏览器工具栏中的扩展图标，打开插件弹窗
3. 在弹窗点击“开启工具条并选择”或“仅显示工具条”
4. 在页面右上角工具条中填写“全局提示词”
5. 点击要改的页面元素，并填写每项修改要求
6. 点击页面工具条里的“复制 Prompt”

> 说明：Chrome 的 `chrome://`、扩展商店、开发者工具等受限页面不允许注入扩展脚本，这是浏览器安全限制。

## 文件结构

- `manifest.json`：Chrome MV3 配置（action popup + content script）
- `popup.html` / `popup.css` / `popup.js`：扩展弹窗开关入口
- `content.js`：页面内工具条、全局提示词、元素高亮、选择与复制逻辑
