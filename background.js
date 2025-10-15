/**
 * A helper function to apply proxy settings and send a response.
 * @param {object} config - The proxy configuration object.
 * @param {function} sendResponse - The callback to send a response to the caller.
 * @param {string} logMessage - A message to log to the console on success.
 */
function applyProxyConfig(config, sendResponse, logMessage) {
  chrome.proxy.settings.set({ value: config, scope: "regular" }, () => {
    console.log(logMessage);
    if (sendResponse) sendResponse({ success: true });
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  let config;

  switch (request.action) {
    case "disableProxy":
      config = { mode: "direct" };
      applyProxyConfig(config, sendResponse, "Proxy disabled.");
      break;

    case "setPacProxy":
      config = {
        mode: "pac_script",
        pacScript: { url: request.pacUrl },
      };
      const logMsg = `Proxy set to PAC script: ${request.pacUrl}`;
      applyProxyConfig(config, sendResponse, logMsg);
      break;
  }

  return true; // Indicates you wish to send a response asynchronously
});

/**
 * Handles the omnibox (address bar) input.
 * The user can type "wproxy", press space, and then enter a URL.
 * When they press Enter, this listener is triggered.
 */
chrome.omnibox.onInputEntered.addListener((text) => {
  console.log("Omnibox input received:", text);

  // We'll treat the input text as a PAC script URL.
  // A simple validation to check if it looks like a URL.
  if (text.startsWith("http")) {
    const config = {
      mode: "pac_script",
      pacScript: { url: text },
    };
    applyProxyConfig(config, null, `Proxy set from omnibox: ${text}`);
    chrome.storage.local.set({ pacUrl: text });
  } else {
    console.error("Invalid PAC URL entered in omnibox:", text);
  }
});
