// Waffle Assist content script: injects a coloured top bar above the page
// with a searchable app launcher and a "most used" quick-access row, so
// finding an M365 app doesn't mean hunting through the stock waffle menu.
(function () {
  if (window.top !== window.self) return; // never inject inside iframes
  if (document.getElementById("waffle-assist-bar")) return; // already injected

  async function init() {
    const settings = await waffleAssistGetSettings();
    if (!settings.showBar) return;

    const [allApps, pinnedIds, mostUsed] = await Promise.all([
      waffleAssistGetAllApps(),
      waffleAssistGetPinned(),
      settings.showMostUsed ? waffleAssistGetMostUsedApps(5) : Promise.resolve([])
    ]);

    document.documentElement.classList.add("waffle-assist-active");

    const bar = buildBar(settings, mostUsed);
    const panel = buildPanel(allApps, pinnedIds);
    document.documentElement.appendChild(bar);
    document.documentElement.appendChild(panel);

    wireInteractions(bar, panel, allApps);
  }

  function buildBar(settings, mostUsed) {
    const bar = document.createElement("div");
    bar.id = "waffle-assist-bar";
    bar.style.background = settings.barColor;

    const waffleBtn = document.createElement("button");
    waffleBtn.className = "wa-btn";
    waffleBtn.id = "waffle-assist-toggle";
    waffleBtn.setAttribute("aria-label", "Open Waffle Assist app launcher");
    waffleBtn.innerHTML = `<span class="wa-waffle-icon">${"<span></span>".repeat(9)}</span>`;
    bar.appendChild(waffleBtn);

    const brand = document.createElement("span");
    brand.className = "wa-brand";
    brand.textContent = "Waffle Assist";
    bar.appendChild(brand);

    const searchWrap = document.createElement("label");
    searchWrap.className = "wa-search-wrap";
    searchWrap.innerHTML = `
      <span class="wa-search-icon">&#128269;</span>
      <input id="waffle-assist-search" class="wa-search-input" type="text"
             placeholder="Find an app" autocomplete="off" />
    `;
    bar.appendChild(searchWrap);

    bar.appendChild(Object.assign(document.createElement("div"), { className: "wa-spacer" }));

    if (mostUsed.length) {
      const mru = document.createElement("div");
      mru.className = "wa-mru";
      mru.setAttribute("aria-label", "Your most used apps");
      mostUsed.forEach((app) => mru.appendChild(makeMruTile(app)));
      bar.appendChild(mru);
    }

    const settingsBtn = document.createElement("button");
    settingsBtn.className = "wa-btn";
    settingsBtn.setAttribute("aria-label", "Waffle Assist settings");
    settingsBtn.textContent = "⚙";
    settingsBtn.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "waffleAssist:openOptions" });
    });
    bar.appendChild(settingsBtn);

    return bar;
  }

  function makeMruTile(app) {
    const tile = document.createElement("button");
    tile.className = "wa-mru-tile";
    tile.style.background = app.color;
    tile.title = app.name;
    tile.setAttribute("aria-label", app.name);
    tile.textContent = app.glyph;
    tile.addEventListener("click", () => launchApp(app));
    return tile;
  }

  function buildPanel(allApps, pinnedIds) {
    const panel = document.createElement("div");
    panel.id = "waffle-assist-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Waffle Assist app launcher");

    const pinnedTitle = document.createElement("div");
    pinnedTitle.className = "wa-panel-section-title";
    pinnedTitle.textContent = "Pinned";
    panel.appendChild(pinnedTitle);

    const grid = document.createElement("div");
    grid.className = "wa-app-grid";
    grid.id = "waffle-assist-grid";
    panel.appendChild(grid);

    const footer = document.createElement("div");
    footer.className = "wa-panel-footer";
    const allLink = document.createElement("button");
    allLink.className = "wa-link-btn";
    allLink.textContent = "Manage apps →";
    allLink.addEventListener("click", () => chrome.runtime.sendMessage({ type: "waffleAssist:openOptions" }));
    footer.appendChild(allLink);
    panel.appendChild(footer);

    renderGrid(grid, allApps, allApps.filter((a) => pinnedIds.includes(a.id)));
    panel.dataset.allApps = "true";
    panel._allApps = allApps;
    panel._pinnedApps = allApps.filter((a) => pinnedIds.includes(a.id));

    return panel;
  }

  function renderGrid(grid, allApps, defaultList) {
    grid.innerHTML = "";
    if (!defaultList.length) {
      const empty = document.createElement("div");
      empty.className = "wa-empty";
      empty.textContent = "No apps to show yet.";
      grid.appendChild(empty);
      return;
    }
    defaultList.forEach((app) => grid.appendChild(makeAppTile(app)));
  }

  function makeAppTile(app) {
    const tile = document.createElement("button");
    tile.className = "wa-app-tile";
    tile.innerHTML = `
      <span class="wa-app-glyph" style="background:${app.color}">${app.glyph}</span>
      <span class="wa-app-label">${app.name}</span>
    `;
    tile.addEventListener("click", () => launchApp(app));
    return tile;
  }

  function launchApp(app) {
    waffleAssistRecordUsage(app.id);
    window.open(app.url, "_blank", "noopener");
    closePanel();
  }

  function openPanel(panel, searchInput) {
    panel.classList.add("wa-open");
    searchInput.focus();
  }

  function closePanel() {
    const panel = document.getElementById("waffle-assist-panel");
    if (panel) panel.classList.remove("wa-open");
  }

  function wireInteractions(bar, panel, allApps) {
    const toggleBtn = bar.querySelector("#waffle-assist-toggle");
    const searchInput = bar.querySelector("#waffle-assist-search");
    const grid = panel.querySelector("#waffle-assist-grid");
    const sectionTitle = panel.querySelector(".wa-panel-section-title");

    toggleBtn.addEventListener("click", () => {
      const isOpen = panel.classList.contains("wa-open");
      if (isOpen) {
        closePanel();
      } else {
        openPanel(panel, searchInput);
      }
    });

    document.addEventListener("click", (evt) => {
      if (!panel.contains(evt.target) && !bar.contains(evt.target)) closePanel();
    });

    document.addEventListener("keydown", (evt) => {
      if (evt.key === "Escape") closePanel();
    });

    let debounceHandle;
    searchInput.addEventListener("input", () => {
      clearTimeout(debounceHandle);
      debounceHandle = setTimeout(() => {
        const term = searchInput.value.trim().toLowerCase();
        openPanel(panel, searchInput);
        if (!term) {
          sectionTitle.textContent = "Pinned";
          renderGrid(grid, allApps, panel._pinnedApps);
          return;
        }
        sectionTitle.textContent = "Search results";
        const matches = allApps.filter((a) => a.name.toLowerCase().includes(term));
        renderGrid(grid, allApps, matches);
      }, 120);
    });

    searchInput.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter") {
        const firstTile = grid.querySelector(".wa-app-tile");
        if (firstTile) firstTile.click();
      }
    });
  }

  init();
})();
