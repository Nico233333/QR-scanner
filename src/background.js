chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  // 1) capture 请求：截图并把 dataUrl + rect 发回 content
  if (msg.action === "capture") {
    const tabId = sender.tab && sender.tab.id;
    if (typeof tabId === "undefined") {
      console.error("No sender.tab.id — cannot reply");
      sendResponse({ ok: false, error: "no_tab" });
      return;
    }

    chrome.tabs.captureVisibleTab(null, { format: "png" }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        console.error("captureVisibleTab error:", chrome.runtime.lastError.message);
        chrome.tabs.sendMessage(tabId, { action: "qr-result", text: null, error: chrome.runtime.lastError.message });
        sendResponse({ ok: false, error: chrome.runtime.lastError.message });
        return;
      }
      // 把完整截图 dataUrl 和原始 rect 发回 content，content 会在页面上下文裁剪并解码
      chrome.tabs.sendMessage(tabId, { action: "page-screenshot", dataUrl, rect: msg.rect }, (resp) => {
        if (chrome.runtime.lastError) {
          console.warn("sendMessage to content failed:", chrome.runtime.lastError.message);
        } else {
          console.log("page-screenshot message delivered, content response:", resp);
        }
      });

      sendResponse({ ok: true });
    });

    return true;
  }

  // 2) open-url
  if (msg.action === "open-url") {
    const rawUrl = msg.url && String(msg.url).trim();
    if (!rawUrl) {
      sendResponse({ ok: false, error: "empty_url" });
      return;
    }

    // 校验并补全协议
    let targetUrl = rawUrl;
    try {
      new URL(targetUrl);
    } catch (err) {
      try {
        targetUrl = "https://" + targetUrl;
        new URL(targetUrl);
      } catch (err2) {
        sendResponse({ ok: false, error: "invalid_url" });
        return;
      }
    }

    try {
      chrome.windows.create({ url: targetUrl, focused: true }, (win) => {
        console.log("Opened in new window:", win && win.id);
        sendResponse({ ok: true, windowId: win && win.id });
      });
      return true; // 异步 sendResponse
    } catch (openErr) {
      console.error("chrome.windows.create failed:", openErr);
      sendResponse({ ok: false, error: openErr && openErr.message });
      return;
    }
  }
});