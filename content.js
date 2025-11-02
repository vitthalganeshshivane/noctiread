const DARK_CLASS = "nocti-dark-embed";

// Function to apply dark mode to a single PDF embed/object
function applyDarkToEmbed(el) {
  try {
    el.classList.add(DARK_CLASS);
    el.style.filter =
      "invert(1) hue-rotate(180deg) brightness(0.95) contrast(0.95)";
    el.style.backgroundColor = "#0f1113";
  } catch (e) {
    console.warn("NoctiRead: could not apply dark mode", e);
  }
}

// Function to remove dark mode
function removeDarkFromEmbed(el) {
  el.classList.remove(DARK_CLASS);
  el.style.filter = "";
  el.style.backgroundColor = "";
}

// ✅ Wrap main logic inside a function
function applyDarkMode() {
  const embeds = Array.from(
    document.querySelectorAll(
      'embed[type="application/pdf"], object[type="application/pdf"], iframe'
    )
  );
  if (!embeds.length) return false;

  embeds.forEach((el) => {
    if (el.tagName.toLowerCase() === "iframe") {
      try {
        el.style.filter =
          "invert(1) hue-rotate(180deg) brightness(0.95) contrast(0.95)";
        el.style.backgroundColor = "#0f1113";
      } catch (e) {
        // ignore cross-origin iframe restrictions
      }
    } else {
      applyDarkToEmbed(el);
    }
  });
  console.log("NoctiRead: Dark mode applied to PDF");
  return true;
}

function removeDarkMode() {
  const embeds = Array.from(document.querySelectorAll(`.${DARK_CLASS}`));
  embeds.forEach(removeDarkFromEmbed);
}

// Listen for toggle messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === "TOGGLE_DARK") {
    if (msg.enabled) {
      const ok = applyDarkMode();
      sendResponse({ applied: ok });
    } else {
      removeDarkMode();
      sendResponse({ removed: true });
    }
  }
});

// Auto-apply if needed
(async function autoApplyIfNeeded() {
  try {
    const url = location.href;
    const originKey = `noctiread_auto_${new URL(url).origin}`;
    chrome.storage.sync.get([originKey, "noctiread_global_enabled"], (data) => {
      const perOrigin = data[originKey];
      const globalEnabled = data["noctiread_global_enabled"];
      if (perOrigin === true || globalEnabled === true) {
        applyDarkMode();
      }
    });
  } catch (e) {}
})();

// Watch DOM for late-loading embeds
const observer = new MutationObserver(() => {
  applyDarkMode();
});
observer.observe(document.documentElement || document.body, {
  childList: true,
  subtree: true,
});
