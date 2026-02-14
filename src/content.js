import { BrowserMultiFormatReader } from '@zxing/library';

if (window.__qr_content_injected) {
  console.log("QR content script already injected");
} else {
  window.__qr_content_injected = true;

  let overlay = null;
  let startX = 0;
  let startY = 0;
  let box = null;
  let toolbar = null;
  let lastRect = null;

  const t = (key) => chrome.i18n.getMessage(key);

  function showModal(text) {
    return new Promise((resolve) => {
      const modal = document.createElement("div");
      modal.className = "qr-modal";
      modal.innerHTML = `
        <div class="title">${t("modal_title")}</div>
        <div class="desc">${t("modal_desc")}<br>${text}</div>
        <div class="actions">
          <button class="qr-btn ghost cancel">${t("modal_cancel")}</button>
          <button class="qr-btn primary ok">${t("modal_open")}</button>
        </div>
      `;
      document.body.appendChild(modal);

      requestAnimationFrame(() => modal.classList.add("show"));

      modal.querySelector(".cancel").onclick = () => {
        modal.remove();
        resolve(false);
      };
      modal.querySelector(".ok").onclick = () => {
        modal.remove();
        resolve(true);
      };
    });
  }

  function showToolbar() {
    toolbar = document.createElement("div");
    toolbar.className = "qr-toolbar";
    toolbar.innerHTML = `
      <button class="qr-btn ghost cancel">${t("modal_cancel")}</button>
      <button class="qr-btn primary ok">${t("modal_scan")}</button>
    `;

    overlay.appendChild(toolbar);

    toolbar.querySelector(".cancel").onclick = () => {
      cleanupUI();
    };

    toolbar.querySelector(".ok").onclick = () => {
      if (!lastRect) return;
      chrome.runtime.sendMessage({ action: "capture", rect: lastRect });
      cleanupUI();
    };

    window.addEventListener("scroll", positionToolbar);
    window.addEventListener("resize", positionToolbar);

    positionToolbar();
  }

  function positionToolbar() {
    if (!toolbar || !box) return;
    const rect = box.getBoundingClientRect();
    toolbar.style.left = rect.right + "px";
    toolbar.style.top = rect.bottom + "px";
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "start-screenshot") {
      startScreenshot();
    }

    if (msg.action === "page-screenshot") {
      handlePageScreenshot(msg.dataUrl, msg.rect);
    }
  });

  function startScreenshot() {
    cleanupUI();

    overlay = document.createElement("div");
    overlay.id = "qr-overlay";
    document.documentElement.appendChild(overlay);

    // 创建四块遮罩
    ["top", "left", "right", "bottom"].forEach(pos => {
      const m = document.createElement("div");
      m.className = "qr-mask qr-mask-" + pos;
      overlay.appendChild(m);
    });

    overlay.addEventListener("mousedown", startDrag);
  }

  function startDrag(e) {
    e.preventDefault();
    startX = e.clientX;
    startY = e.clientY;

    box = document.createElement("div");
    box.className = "selection-box";
    document.documentElement.appendChild(box);

    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", endDrag);
  }

  function onDrag(e) {
    if (!box) return;

    const w = e.clientX - startX;
    const h = e.clientY - startY;

    const left = (w < 0 ? e.clientX : startX);
    const top = (h < 0 ? e.clientY : startY);
    const width = Math.abs(w);
    const height = Math.abs(h);

    box.style.width = width + "px";
    box.style.height = height + "px";
    box.style.left = left + "px";
    box.style.top = top + "px";

    const masks = overlay.querySelectorAll(".qr-mask");
    const [topMask, leftMask, rightMask, bottomMask] = masks;

    // 上
    topMask.style.left = "0px";
    topMask.style.top = "0px";
    topMask.style.width = "100%";
    topMask.style.height = top + "px";

    // 左
    leftMask.style.left = "0px";
    leftMask.style.top = top + "px";
    leftMask.style.width = left + "px";
    leftMask.style.height = height + "px";

    // 右
    rightMask.style.left = (left + width) + "px";
    rightMask.style.top = top + "px";
    rightMask.style.width = (window.innerWidth - (left + width)) + "px";
    rightMask.style.height = height + "px";

    // 下
    bottomMask.style.left = "0px";
    bottomMask.style.top = (top + height) + "px";
    bottomMask.style.width = "100%";
    bottomMask.style.height = (window.innerHeight - (top + height)) + "px";
  }

  function endDrag() {
    window.removeEventListener("mousemove", onDrag);
    window.removeEventListener("mouseup", endDrag);

    if (!box) {
      cleanupUI();
      return;
    }

    overlay.removeEventListener("mousedown", startDrag);

    lastRect = box.getBoundingClientRect();

    showToolbar();
  }

  function cleanupUI() {
    if (overlay) overlay.remove();
    if (box) box.remove();
    if (toolbar) toolbar.remove();

    overlay = null;
    box = null;
    toolbar = null;
    lastRect = null;

    window.removeEventListener("scroll", positionToolbar);
    window.removeEventListener("resize", positionToolbar);
  }

  async function handlePageScreenshot(dataUrl, rect) {
    try {
      const img = new Image();
      img.src = dataUrl;
      await img.decode();

      const dpr = window.devicePixelRatio || 1;
      const canvas = document.createElement("canvas");
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(
        img,
        rect.left * dpr,
        rect.top * dpr,
        rect.width * dpr,
        rect.height * dpr,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const cropped = canvas.toDataURL("image/png");

      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImageUrl(cropped);
      const text = result.getText();

      const open = await showModal(text);
      if (open) {
        chrome.runtime.sendMessage({ action: "open-url", url: text });
      }
    } catch (err) {
      alert(t("toast_no_qr"));
    }
  }
}
