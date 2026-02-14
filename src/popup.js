document.getElementById("title").innerText = chrome.i18n.getMessage("app_name");
document.getElementById("desc").innerText = chrome.i18n.getMessage("app_desc");
document.getElementById("btn-text").innerText = chrome.i18n.getMessage("btn_start");

document.getElementById("start").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "start-screenshot" });
  });
});
