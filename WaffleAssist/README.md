# Waffle Assist

A Chrome extension (Manifest V3) that adds a coloured top bar above Microsoft
365 pages — SharePoint, Outlook, Teams, OneDrive — for a faster "waffle" app
launcher, and a better O365 landing page.

## Features

- **Coloured top bar** injected above the page (like the SPO suite bar), with
  a waffle button, a live search box, and a quick row of your most-used apps.
- **Find apps faster** — type in the bar (or the popup) to filter the full
  app catalog instantly instead of hunting through the stock waffle menu.
- **Usage tracking** — every app you launch is counted in extension storage,
  and the current top apps are mirrored into a `waffle_assist_top_apps`
  cookie on the Microsoft 365 site you're using.
- **Most-used row** in the bar and popup, ranked by click count/recency.
- **Better O365 landing page** — an optional new-tab override with a
  greeting, search, and grids for pinned/most-used/all apps, themed to match
  the bar colour.
- **Custom apps & pinning** — add your own app links (e.g. an internal
  portal) and pin favourites from the options page.
- **Colour picker** — match the bar to your tenant's brand colour, with SPO
  suite-bar-style presets.

## Install (unpacked, for testing/dev)

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `WaffleAssist` folder.
4. Visit a Microsoft 365 page (e.g. `office.com`, `outlook.office.com`,
   a SharePoint site, `teams.microsoft.com`) — the coloured bar appears at
   the top of the page.
5. Open a new browser tab to see the Waffle Assist landing page, or click the
   toolbar icon for the quick launcher popup.

## Project structure

```
WaffleAssist/
  manifest.json
  icons/                     toolbar/store icons
  src/
    shared/
      apps.js                default M365 app catalog + storage keys
      storage.js              usage tracking, settings, cookie mirror
    content/
      waffle-bar.js/css       the injected top bar + app launcher flyout
    background/
      service-worker.js       message handling, install defaults
    popup/                    toolbar popup launcher
    options/                  settings page (colour, pinned apps, custom apps)
    newtab/                   O365-style landing page (new tab override)
```

## Settings

Right-click the toolbar icon → **Options** (or use the gear icon in the bar
or popup) to:

- Toggle the bar on/off, and toggle the "most used" row.
- Change the bar colour (colour picker + presets).
- Pin/unpin apps shown first in the launcher and landing page.
- Add custom app links.
- Clear usage history.
- Turn the new-tab landing page on/off.

## Notes

- No external services are called — the app catalog and icons/glyphs are all
  bundled locally.
- Usage counts live in `chrome.storage.local`; settings, pinned apps, and
  custom apps sync via `chrome.storage.sync`.
