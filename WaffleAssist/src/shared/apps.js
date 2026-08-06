// Default Microsoft 365 app catalog for Waffle Assist.
// Each app is rendered as a coloured tile (initials/emoji) so the extension
// has no dependency on fetching icons from Microsoft's CDN.
const WAFFLE_ASSIST_APPS = [
  { id: "outlook", name: "Outlook", url: "https://outlook.office.com/mail/", glyph: "✉", color: "#0078D4" },
  { id: "teams", name: "Teams", url: "https://teams.microsoft.com/", glyph: "◈", color: "#5B5FC7" },
  { id: "sharepoint", name: "SharePoint", url: "https://www.office.com/launch/sharepoint", glyph: "▲", color: "#038387" },
  { id: "onedrive", name: "OneDrive", url: "https://onedrive.live.com/", glyph: "☁", color: "#0364B8" },
  { id: "word", name: "Word", url: "https://www.office.com/launch/word", glyph: "W", color: "#185ABD" },
  { id: "excel", name: "Excel", url: "https://www.office.com/launch/excel", glyph: "X", color: "#107C41" },
  { id: "powerpoint", name: "PowerPoint", url: "https://www.office.com/launch/powerpoint", glyph: "P", color: "#C43E1C" },
  { id: "onenote", name: "OneNote", url: "https://www.office.com/launch/onenote", glyph: "N", color: "#7719AA" },
  { id: "planner", name: "Planner", url: "https://tasks.office.com/", glyph: "✓", color: "#31752F" },
  { id: "forms", name: "Forms", url: "https://forms.office.com/", glyph: "☑", color: "#8764B8" },
  { id: "power-automate", name: "Power Automate", url: "https://make.powerautomate.com/", glyph: "↻", color: "#0066FF" },
  { id: "power-apps", name: "Power Apps", url: "https://make.powerapps.com/", glyph: "◆", color: "#742774" },
  { id: "viva-engage", name: "Viva Engage", url: "https://web.yammer.com/", glyph: "V", color: "#0F6CBD" },
  { id: "admin", name: "Admin", url: "https://admin.microsoft.com/", glyph: "⚙", color: "#5C2D91" },
  { id: "m365-home", name: "Microsoft 365", url: "https://www.office.com/", glyph: "▦", color: "#EA3E23" }
];

// Namespaced storage/cookie keys shared across all extension surfaces.
const WAFFLE_ASSIST_KEYS = {
  usage: "waffleAssistUsage",       // { [appId]: { count, lastUsed } }
  pinned: "waffleAssistPinned",     // string[] of app ids
  settings: "waffleAssistSettings", // { barColor, showBar, showMostUsed, newTabEnabled }
  customApps: "waffleAssistCustomApps" // user-added apps, same shape as WAFFLE_ASSIST_APPS entries
};

const WAFFLE_ASSIST_DEFAULT_SETTINGS = {
  barColor: "#0F6CBD",
  showBar: true,
  showMostUsed: true,
  newTabEnabled: true
};

if (typeof module !== "undefined") {
  module.exports = { WAFFLE_ASSIST_APPS, WAFFLE_ASSIST_KEYS, WAFFLE_ASSIST_DEFAULT_SETTINGS };
}
