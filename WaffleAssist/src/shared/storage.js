// Storage + usage-tracking helpers shared by every Waffle Assist surface
// (content script, background service worker, popup, options, new tab).
// Usage counts live in chrome.storage.local (the source of truth); the
// current top apps are also mirrored into a cookie on the active
// Microsoft 365 site, per the "add to cookie" requirement, so the count is
// visible to anything that only reads document.cookie.

const WAFFLE_ASSIST_COOKIE_NAME = "waffle_assist_top_apps";
const WAFFLE_ASSIST_COOKIE_MAX_AGE_DAYS = 90;

async function waffleAssistGetUsage() {
  const data = await chrome.storage.local.get(WAFFLE_ASSIST_KEYS.usage);
  return data[WAFFLE_ASSIST_KEYS.usage] || {};
}

async function waffleAssistGetSettings() {
  const data = await chrome.storage.sync.get(WAFFLE_ASSIST_KEYS.settings);
  return { ...WAFFLE_ASSIST_DEFAULT_SETTINGS, ...(data[WAFFLE_ASSIST_KEYS.settings] || {}) };
}

async function waffleAssistSetSettings(partial) {
  const current = await waffleAssistGetSettings();
  const next = { ...current, ...partial };
  await chrome.storage.sync.set({ [WAFFLE_ASSIST_KEYS.settings]: next });
  return next;
}

async function waffleAssistGetPinned() {
  const data = await chrome.storage.sync.get(WAFFLE_ASSIST_KEYS.pinned);
  return data[WAFFLE_ASSIST_KEYS.pinned] || ["outlook", "teams", "sharepoint", "onedrive"];
}

async function waffleAssistSetPinned(ids) {
  await chrome.storage.sync.set({ [WAFFLE_ASSIST_KEYS.pinned]: ids });
}

async function waffleAssistGetCustomApps() {
  const data = await chrome.storage.sync.get(WAFFLE_ASSIST_KEYS.customApps);
  return data[WAFFLE_ASSIST_KEYS.customApps] || [];
}

async function waffleAssistGetAllApps() {
  const custom = await waffleAssistGetCustomApps();
  return [...WAFFLE_ASSIST_APPS, ...custom];
}

// Records a click on an app: bumps its usage count/last-used time and
// refreshes the top-apps cookie on the current site.
async function waffleAssistRecordUsage(appId) {
  const usage = await waffleAssistGetUsage();
  const entry = usage[appId] || { count: 0, lastUsed: 0 };
  entry.count += 1;
  entry.lastUsed = Date.now();
  usage[appId] = entry;
  await chrome.storage.local.set({ [WAFFLE_ASSIST_KEYS.usage]: usage });

  const topIds = waffleAssistRankUsage(usage).slice(0, 5).map((e) => e.id);
  await waffleAssistWriteCookie(topIds);
  return usage;
}

function waffleAssistRankUsage(usage) {
  return Object.entries(usage)
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.count - a.count || b.lastUsed - a.lastUsed);
}

async function waffleAssistGetMostUsedApps(limit = 5) {
  const [usage, allApps] = await Promise.all([waffleAssistGetUsage(), waffleAssistGetAllApps()]);
  const ranked = waffleAssistRankUsage(usage).slice(0, limit);
  return ranked
    .map((r) => allApps.find((a) => a.id === r.id))
    .filter(Boolean);
}

// Cookies can only be written for the page's own origin. Extension pages
// (background, popup, options, new tab) get the "cookies"/"tabs" APIs, so
// they mirror onto whichever O365 site is in the active tab. Content
// scripts don't get those APIs but run directly on the O365 page, so they
// just set document.cookie on themselves.
async function waffleAssistWriteCookie(topIds) {
  const value = encodeURIComponent(topIds.join(","));
  const maxAge = WAFFLE_ASSIST_COOKIE_MAX_AGE_DAYS * 24 * 60 * 60;

  if (typeof chrome !== "undefined" && chrome.cookies && chrome.tabs) {
    try {
      const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      const tab = tabs[0];
      if (tab && tab.url && tab.url.startsWith("http")) {
        const url = new URL(tab.url);
        await chrome.cookies.set({
          url: url.origin,
          name: WAFFLE_ASSIST_COOKIE_NAME,
          value,
          path: "/",
          expirationDate: Date.now() / 1000 + maxAge
        });
      }
    } catch (err) {
      // Best-effort mirror only; usage stats already persisted in storage.local.
      console.warn("Waffle Assist: could not mirror usage cookie", err);
    }
    return;
  }

  if (typeof document !== "undefined") {
    document.cookie = `${WAFFLE_ASSIST_COOKIE_NAME}=${value}; max-age=${maxAge}; path=/; SameSite=Lax`;
  }
}

if (typeof module !== "undefined") {
  module.exports = {
    waffleAssistGetUsage,
    waffleAssistGetSettings,
    waffleAssistSetSettings,
    waffleAssistGetPinned,
    waffleAssistSetPinned,
    waffleAssistGetCustomApps,
    waffleAssistGetAllApps,
    waffleAssistRecordUsage,
    waffleAssistGetMostUsedApps
  };
}
