(async function () {
  const grid = document.getElementById("wa-popup-grid");
  const sectionTitle = document.getElementById("wa-popup-section-title");
  const search = document.getElementById("wa-popup-search");

  const [allApps, pinnedIds, mostUsed, settings] = await Promise.all([
    waffleAssistGetAllApps(),
    waffleAssistGetPinned(),
    waffleAssistGetMostUsedApps(8),
    waffleAssistGetSettings()
  ]);

  document.documentElement.style.setProperty("--wa-accent", settings.barColor);

  const pinnedApps = allApps.filter((a) => pinnedIds.includes(a.id));
  const defaultList = mostUsed.length ? mostUsed : pinnedApps;
  sectionTitle.textContent = mostUsed.length ? "Most used" : "Pinned";
  renderGrid(defaultList);

  document.getElementById("wa-open-options").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  let debounceHandle;
  search.addEventListener("input", () => {
    clearTimeout(debounceHandle);
    debounceHandle = setTimeout(() => {
      const term = search.value.trim().toLowerCase();
      if (!term) {
        sectionTitle.textContent = mostUsed.length ? "Most used" : "Pinned";
        renderGrid(defaultList);
        return;
      }
      sectionTitle.textContent = "Search results";
      renderGrid(allApps.filter((a) => a.name.toLowerCase().includes(term)));
    }, 100);
  });

  function renderGrid(apps) {
    grid.innerHTML = "";
    if (!apps.length) {
      const empty = document.createElement("div");
      empty.className = "wa-popup-empty";
      empty.textContent = "No apps found.";
      grid.appendChild(empty);
      return;
    }
    apps.forEach((app) => {
      const tile = document.createElement("button");
      tile.className = "wa-popup-tile";
      tile.innerHTML = `
        <span class="wa-popup-glyph" style="background:${app.color}">${app.glyph}</span>
        <span class="wa-popup-label">${app.name}</span>
      `;
      tile.addEventListener("click", async () => {
        await waffleAssistRecordUsage(app.id);
        chrome.tabs.create({ url: app.url });
        window.close();
      });
      grid.appendChild(tile);
    });
  }
})();
