<div align="center">
  <img src="icons/icon.png" alt="Members-Only Hider Logo" width="128" height="128">
  <h1>Youtube Members-Only Video Hider</h1>
  <p><em>Intercepts and completely scrubs members-only video payloads natively. Ultra-fast and lightweight.</em></p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
  [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
</div>

## 🚀 Overview

**Youtube Members-Only Video Hider** is a fast, lightweight, open-source Google Chrome extension that hides "Members-only" videos across YouTube. It intercepts the background network payloads (XHR/Fetch) that YouTube uses to populate the UI, and scrubs members-only videos *before* they are even rendered on the screen.

## ✨ Features

- **Ultra-Fast & Native**: By intercepting XHR/Fetch requests, it removes videos directly from the YouTube API payload. No visual "flashing" or layout jumping that usually happens with CSS-based hiders.
- **Granular Control**: Choose exactly where you want members-only videos hidden:
  - Home Feed
  - Subscriptions
  - Channel Pages
  - Search Results
  - Playlists
  - Explore & Trending
  - Video Sidebar
- **Modern UI**: Clean, YouTube-inspired dark mode interface that feels like a native part of your browser.
- **Privacy-First**: No data collection, trackers, or remote servers. All processing happens locally on your machine.

## 🛠️ Installation

### Official Chrome Web Store
*(Coming Soon - Link will be placed here once published)*

### Manual Installation (Developer Mode)

1. Clone the repository or download the ZIP:
   ```bash
   git clone https://github.com/dettinjo/members-only-hider.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle switch in the top right corner.
4. Click the **Load unpacked** button and select the cloned `members-only-hider` directory.
5. The extension is now installed and active!

## ⚙️ Configuration

Click the extension icon in your toolbar to open the settings popup. Use the **Master Enable** toggle to turn the extension completely on or off. You can also customize specifically which sections of YouTube should be filtered using the sub-settings. 

*Note: You may need to press the "Reload YouTube" button or manually refresh the page for settings to take effect.*

## 🤝 Contributing

We love contributions from the community! If you've found a bug, have a feature suggestion, or want to contribute code:

1. Check out our [Contributing Guidelines](CONTRIBUTING.md) for details on getting started.
2. Check the open issues or open a new one to discuss your ideas.

## 📦 Publishing to the Chrome Web Store

For maintainers looking to publish updates to the Chrome Web Store:
1. Ensure the `version` number in `manifest.json` is updated.
2. Run the packaging script: `./scripts/package.sh`, which will create a `release.zip` file.
3. Upload the resulting `release.zip` to the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole).
4. For store listing details, make sure to read the [Privacy Policy](PRIVACY_POLICY.md).

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 💬 Contact & Support

- **Website**: [codeby.joeldettinger.de](https://codeby.joeldettinger.de)
- **Feedback & Bugs**: [GitHub Issues](https://github.com/dettinjo/members-only-hider/issues)
