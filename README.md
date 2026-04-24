# React Icons SVG Downloader

> A Chrome/Chromium browser extension that lets you download any icon from [react-icons.github.io](https://react-icons.github.io/react-icons) as a properly named `.svg` file — with a single click.

---

## ✨ Features

- **Hover button** — a small download button (`↓`) appears on every icon card when you hover over it.
- **Clickable icon name** — the icon label below each icon becomes a download link.
- **Right-click context menu** — right-click any icon card to get a custom "Download \<Name\>.svg" option.
- **Auto-named files** — the file is saved as `IconName.svg` (e.g. `MdDownload.svg`), stripping the library prefix automatically.
- **Clean SVG output** — exports a standards-compliant SVG with a proper `xmlns`, `viewBox`, and `width`/`height` attributes. `currentColor` fill/stroke values are replaced with `#000000` for portability.
- **SPA-aware** — uses a `MutationObserver` to detect dynamically loaded icon grids (infinite scroll / category switching) and injects download controls automatically.
- **Status indicator** — the extension popup shows whether you are on a supported icons page.

---

## 📁 Project Structure

```
react-icons-downloader-extension/
├── manifest.json       # Extension manifest (Manifest V3)
├── background.js       # Service Worker — handles downloads via chrome.downloads API
├── content.js          # Content script — injects UI controls into icon cards
├── content.css         # Styles for injected buttons, context menu, and toast notifications
├── popup.html          # Extension popup UI
├── popup.css           # Popup styles
├── popup.js            # Popup logic — detects active tab and shows status
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🚀 Installation (Developer Mode)

> No Chrome Web Store listing yet. Install the extension as an unpacked extension.

1. Open Chrome (or any Chromium-based browser) and navigate to `chrome://extensions`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `react-icons-downloader-extension/` folder.
5. The extension icon will appear in your toolbar.

---

## 🖱️ How to Use

1. Open [react-icons.github.io/react-icons/icons/](https://react-icons.github.io/react-icons/icons/) and navigate to any icon category.
2. **Option A — Hover button:** Hover over any icon card → click the **↓** button that appears in the bottom-right corner.
3. **Option B — Name link:** Click directly on the icon's name label.
4. **Option C — Right-click:** Right-click any icon card → select **Download \<IconName\>.svg**.
5. The file is saved automatically to your browser's default Downloads folder.

A toast notification confirms each download (e.g. `⬇ MdDownload.svg`).

---

## ⚙️ How It Works

| Component | Role |
|---|---|
| `content.js` | Injected into `react-icons.github.io/react-icons/icons/*` pages. Selects every `div.item` containing an SVG, attaches the hover button, name link, and right-click menu. Uses a `MutationObserver` for dynamic content. |
| `background.js` | Service Worker that receives `downloadSVG` messages from the content script, encodes the SVG as a Base64 data URL, and calls `chrome.downloads.download()`. |
| `popup.js` | Queries the active tab URL and updates the popup status indicator accordingly. |

### SVG Extraction Details

- Clones the live `<svg>` element from the DOM.
- Adds `xmlns="http://www.w3.org/2000/svg"` and ensures a `viewBox` attribute is present.
- Normalizes dimensions to `24×24`.
- Replaces all `currentColor` fill/stroke references with `#000000`.
- Prepends the `<?xml version="1.0" encoding="UTF-8"?>` declaration.

---

## 🔐 Permissions

| Permission | Reason |
|---|---|
| `downloads` | Trigger file downloads via `chrome.downloads.download()` |
| `activeTab` | Read the current tab URL to show the correct popup status |
| `scripting` | Reserved for potential future programmatic injection |
| `host_permissions` → `https://react-icons.github.io/*` | Restricts content script injection to the target website only |

---

## 🛠️ Development Notes

- Built with **Manifest V3**.
- No external dependencies — pure vanilla JavaScript.
- The download flow uses a **Base64 data URL** instead of `URL.createObjectURL()` because Service Workers do not have access to `Blob` URLs in MV3.
- A `debounced MutationObserver` (400 ms) prevents excessive re-injection on rapid DOM updates.
- An initial `setTimeout(inject, 800)` handles pages where the icon grid is rendered after the document idle event fires.

---

## 🌐 Supported Pages

The content script activates only on URLs matching:

```
https://react-icons.github.io/react-icons/icons/*
```

---

## 📄 License

MIT — free to use, modify, and distribute.
