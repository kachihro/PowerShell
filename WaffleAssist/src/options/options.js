(async function () {
  const PRESET_COLORS = ["#0F6CBD", "#038387", "#5C2D91", "#107C41", "#A4262C", "#CA5010", "#5B5FC7"];

  const showBarInput = document.getElementById("wa-show-bar");
  const barColorInput = document.getElementById("wa-bar-color");
  const swatchesEl = document.getElementById("wa-swatches");
  const showMostUsedInput = document.getElementById("wa-show-most-used");
  const newTabEnabledInput = document.getElementById("wa-newtab-enabled");
  const pinGrid = document.getElementById("wa-pin-grid");
  const addForm = document.getElementById("wa-add-app-form");
  const customList = document.getElementById("wa-custom-list");
  const clearUsageBtn = document.getElementById("wa-clear-usage");
  const savedMsg = document.getElementById("wa-saved-msg");

  let settings = await waffleAssistGetSettings();
  let pinnedIds = await waffleAssistGetPinned();
  let customApps = await waffleAssistGetCustomApps();

  renderSwatches();
  applySettingsToForm();
  await renderPinGrid();
  renderCustomList();

  showBarInput.addEventListener("change", () => save({ showBar: showBarInput.checked }));
  showMostUsedInput.addEventListener("change", () => save({ showMostUsed: showMostUsedInput.checked }));
  newTabEnabledInput.addEventListener("change", () => save({ newTabEnabled: newTabEnabledInput.checked }));
  barColorInput.addEventListener("input", () => {
    save({ barColor: barColorInput.value });
    renderSwatches();
  });

  addForm.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    const name = document.getElementById("wa-add-name").value.trim();
    const url = document.getElementById("wa-add-url").value.trim();
    const glyph = document.getElementById("wa-add-glyph").value.trim() || name.charAt(0).toUpperCase();
    const color = document.getElementById("wa-add-color").value;
    if (!name || !url) return;

    const id = "custom-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now();
    customApps.push({ id, name, url, glyph, color });
    await chrome.storage.sync.set({ [WAFFLE_ASSIST_KEYS.customApps]: customApps });
    addForm.reset();
    document.getElementById("wa-add-color").value = "#5C2D91";
    renderCustomList();
    await renderPinGrid();
    flashSaved();
  });

  clearUsageBtn.addEventListener("click", async () => {
    await chrome.storage.local.set({ [WAFFLE_ASSIST_KEYS.usage]: {} });
    flashSaved();
  });

  function renderSwatches() {
    swatchesEl.innerHTML = "";
    PRESET_COLORS.forEach((color) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "wa-swatch" + (settings.barColor.toLowerCase() === color.toLowerCase() ? " wa-swatch-active" : "");
      dot.style.background = color;
      dot.setAttribute("aria-label", `Use ${color} as the bar colour`);
      dot.addEventListener("click", () => {
        barColorInput.value = color;
        save({ barColor: color });
        renderSwatches();
      });
      swatchesEl.appendChild(dot);
    });
  }

  function applySettingsToForm() {
    showBarInput.checked = settings.showBar;
    barColorInput.value = settings.barColor;
    showMostUsedInput.checked = settings.showMostUsed;
    newTabEnabledInput.checked = settings.newTabEnabled;
  }

  async function renderPinGrid() {
    const allApps = await waffleAssistGetAllApps();
    pinGrid.innerHTML = "";
    allApps.forEach((app) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "wa-pin-tile" + (pinnedIds.includes(app.id) ? " wa-pinned" : "");
      tile.innerHTML = `
        <span class="wa-pin-glyph" style="background:${app.color}">${app.glyph}</span>
        <span class="wa-pin-label">${app.name}</span>
      `;
      tile.addEventListener("click", async () => {
        pinnedIds = pinnedIds.includes(app.id)
          ? pinnedIds.filter((id) => id !== app.id)
          : [...pinnedIds, app.id];
        await waffleAssistSetPinned(pinnedIds);
        tile.classList.toggle("wa-pinned");
        flashSaved();
      });
      pinGrid.appendChild(tile);
    });
  }

  function renderCustomList() {
    customList.innerHTML = "";
    if (!customApps.length) {
      const li = document.createElement("li");
      li.textContent = "No custom apps added yet.";
      customList.appendChild(li);
      return;
    }
    customApps.forEach((app) => {
      const li = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = `${app.name} — ${app.url}`;
      const removeBtn = document.createElement("button");
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", async () => {
        customApps = customApps.filter((a) => a.id !== app.id);
        await chrome.storage.sync.set({ [WAFFLE_ASSIST_KEYS.customApps]: customApps });
        pinnedIds = pinnedIds.filter((id) => id !== app.id);
        await waffleAssistSetPinned(pinnedIds);
        renderCustomList();
        await renderPinGrid();
      });
      li.appendChild(label);
      li.appendChild(removeBtn);
      customList.appendChild(li);
    });
  }

  async function save(partial) {
    settings = await waffleAssistSetSettings(partial);
    flashSaved();
  }

  let flashTimer;
  function flashSaved() {
    savedMsg.hidden = false;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => (savedMsg.hidden = true), 1500);
  }
})();
