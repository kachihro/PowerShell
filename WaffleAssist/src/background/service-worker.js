importScripts("../shared/apps.js", "../shared/storage.js");

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    await waffleAssistSetSettings({});
    await waffleAssistSetPinned(["outlook", "teams", "sharepoint", "onedrive"]);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || !message.type) return;

  if (message.type === "waffleAssist:openOptions") {
    chrome.runtime.openOptionsPage();
    return;
  }

  if (message.type === "waffleAssist:recordUsage") {
    waffleAssistRecordUsage(message.appId).then(() => sendResponse({ ok: true }));
    return true; // keep the message channel open for the async response
  }
});
