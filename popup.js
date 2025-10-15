document.addEventListener("DOMContentLoaded", () => {
  const hostInput = document.getElementById("proxy-host");
  const portInput = document.getElementById("proxy-port");
  const pacUrlInput = document.getElementById("pac-url");
  const setProxyButton = document.getElementById("set-proxy");
  const setPacButton = document.getElementById("set-pac");
  const disableProxyButton = document.getElementById("disable-proxy");

  // Load saved settings
  chrome.storage.local.get(["proxyHost", "proxyPort", "pacUrl"], (result) => {
    if (result.proxyHost) {
      hostInput.value = result.proxyHost;
    }
    if (result.proxyPort) {
      portInput.value = result.proxyPort;
    }
    if (result.pacUrl) {
      pacUrlInput.value = result.pacUrl;
    }
  });

  setProxyButton.addEventListener("click", () => {
    const host = hostInput.value;
    const port = portInput.value;

    if (host && port) {
      // Save settings
      chrome.storage.local.set({ proxyHost: host, proxyPort: port });

      // Send message to background script
      chrome.runtime.sendMessage(
        { action: "setProxy", host, port },
        (response) => {
          if (response.success) {
            window.close(); // Close popup on success
          }
        }
      );
    } else {
      alert("Please enter both host and port.");
    }
  });

  setPacButton.addEventListener("click", () => {
    const pacUrl = pacUrlInput.value;

    if (pacUrl) {
      // Save setting
      chrome.storage.local.set({ pacUrl: pacUrl });

      // Send message to background script
      chrome.runtime.sendMessage(
        { action: "setPacProxy", pacUrl: pacUrl },
        (response) => {
          if (response.success) {
            window.close(); // Close popup on success
          }
        }
      );
    } else {
      alert("Please enter a PAC script URL.");
    }
  });

  disableProxyButton.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "disableProxy" }, (response) => {
      if (response.success) {
        window.close(); // Close popup on success
      }
    });
  });
});
