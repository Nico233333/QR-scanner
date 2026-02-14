### QR Scanner 扩展 README

#### 项目简介
**QR Scanner** 是一个现代化、轻量级的浏览器扩展，用于在任意网页上截取屏幕区域并识别二维码。

---

#### 主要功能
- **根据截图识别二维码**：在任意页面选择矩形区域进行截图，截图内容使用ZXing（`@zxing/library`）进行本地解码，无需上传图片保证用户的隐私安全。  

---

#### 快速开始
**克隆仓库**
```bash
git clone https://github.com/yourname/qr-scanner.git
cd qr-scanner
```

**安装依赖并构建（示例使用 npm）**
```bash
npm install
npm run build
```

**在 Chrome 中加载扩展**
1. 打开 `chrome://extensions/`。  
2. 开启右上角的“开发者模式”。  
3. 点击“加载已解压的扩展程序”，选择 `dist/` 或构建输出目录。  

---

#### 文件结构（示例）
```
qr-scanner/
├─ _locales/
│  ├─ en/messages.json
│  ├─ zh_CN/messages.json
│  └─ ja/messages.json
├─ src/
│  ├─ popup.html
│  ├─ popup.js
│  ├─ popup.css
│  ├─ content.js
│  ├─ overlay.css
│  └─ background.js
├─ dist/                # 成果物输出目录
├─ manifest.json
├─ package.json
└─ README.md
```

---

#### 使用说明
**打开扩展**
- 点击浏览器工具栏扩展图标，弹出 `popup`，点击 **开始截图**。  

**截图流程**
1. 点击开始截图后，页面出现灰幕遮罩。  
2. 鼠标拖拽绘制矩形选区。  
3. 松开鼠标后，选区右下角出现工具栏（取消 / 扫描）。  
4. 点击 **取消**：退出截图模式。  
5. 点击 **扫描**：扩展会截取页面可视区域并裁剪为选区大小，然后本地解码二维码。  
6. 若识别成功，显示模态框并提供后续操作（例如打开 URL）。

**国际化**
- 文本通过 `chrome.i18n.getMessage()` 获取，语言包位于 `_locales`。  
- 若需新增语言，按 Chrome i18n 规范在 `_locales/xx/messages.json` 添加对应条目，并在 `manifest.json` 保持 `default_locale`。

---

#### 贡献指南
**欢迎贡献**：提交 issue、PR 或建议。  
**分支策略**：使用 `main` 作为稳定分支，feature 分支以 `feat/xxx` 命名。    
**提交信息**：使用简洁的英文或中文描述变更，PR 包含变更说明与截图（如 UI 修改）。

---

#### 许可证
**MIT License**
