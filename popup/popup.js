document.addEventListener("DOMContentLoaded", async () => {
  const toggle = document.getElementById("toggle");
  const saveOrigin = document.getElementById("saveOrigin");
  const globalToggle = document.getElementById("globalToggle");

  console.log("popup.js loaded");

  // Load saved settings
  chrome.storage.sync.get(["noctiread_global_enabled"], (data) => {
    globalToggle.checked = data["noctiread_global_enabled"] || false;
  });

  // Toggle current tab dark mode
  toggle.addEventListener("change", async (e) => {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    chrome.tabs.sendMessage(tab.id, {
      type: "TOGGLE_DARK",
      enabled: e.target.checked,
    });
  });

  // Save preference for this origin
  saveOrigin.addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    const originKey = `noctiread_auto_${new URL(tab.url).origin}`;
    chrome.storage.sync.set({ [originKey]: toggle.checked }, () => {
      alert("Preference saved for this site!");
    });
  });

  // Global auto-enable
  globalToggle.addEventListener("change", (e) => {
    chrome.storage.sync.set(
      { noctiread_global_enabled: e.target.checked },
      () => {
        console.log("Global auto-enable changed:", e.target.checked);
      }
    );
  });
});
