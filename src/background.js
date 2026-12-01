import { FLAG_KEY } from "./utils/keys.js";
import contentScript from "./content.js?script";

const MENU_ID = "textsurf-menu";

let openInBackground = false;
void chrome.storage.local.get(FLAG_KEY).then((stored) => {
  openInBackground = Boolean(stored[FLAG_KEY]);
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && FLAG_KEY in changes) {
    openInBackground = Boolean(changes[FLAG_KEY].newValue);
  }
});

function luckyUrl(query) {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}&btnI=1`;
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: '"%s" ➔ Surf',
      contexts: ["selection"],
    });
  });
});

async function sendSurfToTab(tabId, selectedText, preview = false) {
  if (!tabId) return;
  const payload = {
    type: "TEXTSURF_SELECTION",
    selectedText: selectedText || "",
    preview,
  };
  try {
    await chrome.tabs.sendMessage(tabId, payload);
  } catch {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: [contentScript],
      });
      await chrome.tabs.sendMessage(tabId, payload);
    } catch {
      // Restricted pages (e.g. chrome://, about:, Web Store) cannot be scripted.
    }
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  sendSurfToTab(tab.id, info.selectionText, false);
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== "textsurf-run") return;
  const run = (target) => sendSurfToTab(target?.id, "", true);
  if (tab?.id) {
    run(tab);
    return;
  }
  void chrome.tabs
    .query({ active: true, currentWindow: true })
    .then(([active]) => run(active));
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "OPEN_URL") return;
  const query = String(message.query || "").trim();
  const direct = String(message.url || "").trim();
  if (!query && !direct) {
    sendResponse({ ok: false });
    return;
  }
  const url = direct || luckyUrl(query);
  void chrome.tabs
    .create({
      url,
      active: !openInBackground,
    })
    .then(() => sendResponse({ ok: true }))
    .catch(() => sendResponse({ ok: false }));
  return true;
});
