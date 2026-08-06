(async function () {
  const settings = await waffleAssistGetSettings();

  if (!settings.newTabEnabled) {
    document.getElementById("wa-newtab-main").hidden = true;
    document.getElementById("wa-hero").hidden = true;
    const disabled = document.getElementById("wa-newtab-disabled");
    disabled.hidden = false;
    document.getElementById("wa-newtab-enable").addEventListener("click", async () => {
      await waffleAssistSetSettings({ newTabEnabled: true });
      location.reload();
    });
    return;
  }

  document.documentElement.style.setProperty("--wa-accent", settings.barColor);
  document.documentElement.style.setProperty("--wa-accent-dark", shade(settings.barColor, -0.25));

  document.getElementById("wa-greeting").textContent = greeting();

  const [allApps, pinnedIds, mostUsed] = await Promise.all([
    waffleAssistGetAllApps(),
    waffleAssistGetPinned(),
    waffleAssistGetMostUsedApps(8)
  ]);

  const pinnedApps = allApps.filter((a) => pinnedIds.includes(a.id));
  renderGrid("wa-pinned-grid", pinnedApps, "Pin some apps in Waffle Assist settings.");
  renderGrid("wa-mostused-grid", mostUsed, "Apps you open will show up here.");
  renderGrid("wa-all-grid", allApps, "No apps found.");

  const search = document.getElementById("wa-newtab-search");
  search.focus();
  search.addEventListener("input", () => {
    const term = search.value.trim().toLowerCase();
    const matches = term ? allApps.filter((a) => a.name.toLowerCase().includes(term)) : allApps;
    renderGrid("wa-all-grid", matches, "No apps found.");
  });
  search.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter") {
      const firstTile = document.querySelector("#wa-all-grid .wa-newtab-tile");
      if (firstTile) firstTile.click();
    }
  });

  function renderGrid(elementId, apps, emptyText) {
    const el = document.getElementById(elementId);
    el.innerHTML = "";
    if (!apps.length) {
      const empty = document.createElement("div");
      empty.className = "wa-newtab-empty";
      empty.textContent = emptyText;
      el.appendChild(empty);
      return;
    }
    apps.forEach((app) => {
      const tile = document.createElement("button");
      tile.className = "wa-newtab-tile";
      tile.innerHTML = `
        <span class="wa-newtab-glyph" style="background:${app.color}">${app.glyph}</span>
        <span class="wa-newtab-label">${app.name}</span>
      `;
      tile.addEventListener("click", async () => {
        await waffleAssistRecordUsage(app.id);
        location.href = app.url;
      });
      el.appendChild(tile);
    });
  }

  function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }

  function shade(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(255 * percent);
    const r = Math.max(0, Math.min(255, (num >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
    const b = Math.max(0, Math.min(255, (num & 0xff) + amt));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
})();
