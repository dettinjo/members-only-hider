// Cleaned-up content.js that acts strictly as a bridge
// Inject the interceptor.js into the MAIN world context cleanly.

const script = document.createElement('script');
script.src = chrome.runtime.getURL('interceptor.js');
script.onload = function() {
    this.remove(); // Self-clean
};
(document.head || document.documentElement).appendChild(script);

// Sync local storage state to the MAIN world variables silently
chrome.storage.local.get(['extensionSettings'], (result) => {
  const settings = result.extensionSettings || { master: true, home: true, subs: true, channel: true, search: true, sidebar: true, playlists: true, explore: true };
  window.postMessage({ type: "NANO_BANANA_SETTINGS", settings: settings }, "*");
});

// Real-time synchronization when toggle clicked in popup
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.extensionSettings) {
      window.postMessage({ type: "NANO_BANANA_SETTINGS", settings: changes.extensionSettings.newValue }, "*");
  }
});
