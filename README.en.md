# QR Scanner Extension README

#### Overview
**QR Scanner** is a modern, lightweight browser extension that lets users capture a rectangular region of any webpage and detect QR codes.

---

#### Key Features
- **Detect QR codes from screenshots**: Draw a rectangular selection on any page; the captured image is decoded locally using ZXing (`@zxing/library`) with no uploads, preserving user privacy.

---

#### Quick Start
**Clone the repository**
```bash
git clone https://github.com/yourname/qr-scanner.git
cd qr-scanner
```

**Install dependencies and build (example using npm)**
```bash
npm install
npm run build
```

**Load the extension in Chrome**
1. Open `chrome://extensions/`.  
2. Enable **Developer mode** (top-right).  
3. Click **Load unpacked** and select the `dist/` directory (or your build output).

---

#### File Structure (example)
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
├─ dist/                # build output directory
├─ manifest.json
├─ package.json
└─ README.md
```

---

#### Usage
**Open the extension**
- Click the extension icon in the browser toolbar to open the popup, then click **Start Screenshot**.

**Screenshot flow**
1. After clicking Start Screenshot, the page is dimmed with an overlay.  
2. Drag to draw a rectangular selection.  
3. Release the mouse to reveal a toolbar at the selection’s bottom-right (Cancel / Scan).  
4. Click **Cancel** to exit selection mode.  
5. Click **Scan** to capture the visible page, crop to the selection, and decode the QR code locally.  
6. If decoding succeeds, a modal displays the result and follow-up actions (for example, open the decoded URL).

**Internationalization**
- UI strings are loaded via `chrome.i18n.getMessage()` from the `_locales` folder.  
- To add a language, create `_locales/xx/messages.json` following Chrome i18n format and keep `default_locale` set in `manifest.json`.

---

#### Contributing
**Contributions welcome**: open issues or submit pull requests.  
**Branch strategy**: use `main` for stable releases; feature branches should use `feat/xxx`.  
**Commit messages**: keep them concise; include screenshots for UI changes.

---

#### License
**MIT License**