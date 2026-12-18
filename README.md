# Google Chrome Extension JournalMetrics
Automatically display journal quartile rankings (Q1–Q4) and a dynamic publication visualization dashboard directly on Google Scholar pages and author profiles.


# 📊 Journal Metrics for Google Scholar (v1.0.3)

A Chrome extension that automatically overlays journal quartile rankings (`Q1`–`Q4`) and renders a floating publication-breakdown pie chart directly on Google Scholar pages and author profiles.

- 🛒 **Chrome Web Store Listing:** [Journal Metrics on Chrome Web Store](https://chromewebstore.google.com/detail/journal-metrics/ikgjgldbgmndfddmecankiamocoikcid)
- 👥 **Active Users:** 2,000+ users
- ⭐ **Rating:** 5.0 / 5 
- 🏷️ **Current Version:** `1.0.3` (listed June 22, 2025; ~28.88 MiB on the store)
- 🎓 **Category:** Education Extension
- 🔒 **Privacy Disclosure:** Developer discloses no data collection or use, and no sale of user data to third parties outside approved use cases.

---

## 📑 Table of Contents

1. [Overview](#-overview)
2. [Key Features & Behavior](#-key-features--behavior)
3. [Architecture & Data Flow](#️-architecture--data-flow)
4. [Detailed File-by-File Reference](#-detailed-file-by-file-reference)
5. [Installation Guide](#-installation-guide)
6. [Repository Hygiene Notes (`.crx` & Dataset)](#-repository-hygiene-notes-crx--dataset)
7. [Known Limitations & Troubleshooting](#️-known-limitations--troubleshooting)
8. [Changelog](#-changelog)
9. [License & Contact](#-license--contact)

---

## 🔍 Overview

**Journal Metrics** reduces manual tab-switching when evaluating academic venues on Google Scholar. It automatically matches publication venues against bundled spreadsheet data to surface quartile indicators—including multi-category combinations—while also giving researchers a popup interface for manual lookups and a profile-level pie chart summary.

---

## ✨ Key Features & Behavior

- 🏷️ **Automatic Quartile Detection:** Scans Google Scholar result/profile entries and attaches quartile rankings (`Q1`–`Q4`) inline.
- 🔤 **Alphabetized Multi-Category Labels:** Journals mapped to multiple subject categories can surface combined labels such as `Q1Q2`, ordered alphabetically by their corresponding categories.
- 📊 **Floating Author Profile Dashboard:** On Google Scholar profile pages, renders a floating pie chart summarizing:
  - Journals grouped by quartile (`Q1`–`Q4`)
  - Conference papers
  - Unmatched / not-found venues
- 📍 **Profile Placement (`v1.0.3`):** Anchored after the **Cited by** section on Google Scholar profile pages.
- 🔄 **Dynamic DOM Tracking:** Adapts as Google Scholar lazily loads additional citations or updates page content.
- 🔎 **Manual Lookup:** Supports searching for additional journal details beyond automatic badge injection.

---

## 🏗️ Architecture & Data Flow

1. **Manifest & Assets (`manifest.json`, `icon*.png`)** register the extension, permissions, content script injection targets, UI entry point, and packaged resources.
2. **Dataset Parsing (`excel_data.xlsx` + `xlsx.full.min.js`)** provides client-side spreadsheet parsing so venue titles can be normalized and matched without requiring a paid external API for every lookup.
3. **Page Enrichment (`content.js` + `style.css`)** reads venue strings on Google Scholar, injects quartile badges, observes dynamic updates, and mounts the chart container after **Cited by**.
4. **Visualization (`chart.min.js`)** renders the pie chart breakdown across quartiles, conference proceedings, and unmatched entries.
5. **Popup & Background Coordination (`popup.html`, `popup.js`, `background.js`)** handle manual queries, toolbar interactions, and cross-context state/messaging.

---

## 📂 Detailed File-by-File Reference

### ⚙️ Core Extension & Logic
- **`manifest.json`** — The Chrome Extension manifest file. Declares `manifest_version`, extension name/version (`1.0.3`), permissions/host permissions, `content_scripts` match patterns for Google Scholar, `action`/`browser_action` popup wiring, background script/service worker configuration, `web_accessible_resources` (if `excel_data.xlsx` is fetched by content/popup scripts), and icon paths.
- **`background.js`** — Background script / service worker responsible for extension-level lifecycle hooks (install/update), message routing between the popup and content scripts, and any shared caching or state coordination.
- **`content.js`** — Primary DOM integration script injected into Google Scholar pages. Extracts publication/journal titles, normalizes strings for matching, injects quartile badges, listens for dynamic DOM changes (e.g., pagination or "Show more"), computes category counts, and places the pie chart after the **Cited by** block.
- **`popup.html`** — Markup for the toolbar popup window. Defines the search input, result containers, status messages, and layout hooks consumed by `popup.js`.
- **`popup.js`** — Controller logic for `popup.html`. Captures manual journal/metric queries, loads and searches `excel_data.xlsx` via SheetJS, formats multi-category quartiles, and optionally triggers actions in the active tab.
- **`style.css`** — Styling rules for injected quartile badges, hover/tooltip states, popup controls, and the floating pie chart card so it stays legible against Google Scholar's layout.

### 📚 Data & Bundled Libraries
- **`excel_data.xlsx`** — Local Excel workbook containing the bundled journal metrics, venue names, and quartile/category mappings. Primary reason the packaged extension is relatively heavy (~28.88 MiB on the Chrome Web Store).
- **`xlsx.full.min.js`** — Minified **SheetJS** browser bundle used to parse `.xlsx` workbooks directly in JavaScript without a backend server.
- **`chart.min.js`** — Minified **Chart.js** bundle used to render the pie chart summarizing Q1–Q4 journals, conference papers, and unmatched items.

### 🎨 Visual Assets
- **`icon16.png`** — 16×16 px icon used in compact browser surfaces (e.g., toolbar/context menus where applicable).
- **`icon48.png`** — 48×48 px icon used on the `chrome://extensions` management page.
- **`icon128.png`** — 128×128 px high-resolution icon used in the Chrome Web Store listing and install prompts.

### 📦 Packaged Artifacts (`.crx`)
- **`journalmetrics.crx`** — Packaged Chrome extension archive for `v1.0.3` (named after the extension).
- **`V1.0.3.crx`** — Version-labeled `.crx` archive for `v1.0.3`. Check SHA-256 hashes against `journalmetrics.crx` to confirm whether it is a duplicate copy.
- **`Zipfile.crx`** — Additional `.crx`-suffixed archive present in the `v1.0.3` export folder. Document its exact checksum/purpose or remove it from the root tree if it is an intermediate build artifact.

---

## 🚀 Installation Guide

### Option A: Chrome Web Store (Recommended)
1. Visit [Journal Metrics on Chrome Web Store](https://chromewebstore.google.com/detail/journal-metrics/ikgjgldbgmndfddmecankiamocoikcid).
2. Click **Add to Chrome** and approve the prompt.

### Option B: Load Unpacked (Source / Developer Mode)
1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome or a Chromium-based browser.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the folder containing `manifest.json`.

### Option C: Pre-built `.crx`
Note that modern Chrome blocks direct drag-and-drop installation of third-party `.crx` files outside enterprise policies; prefer **Option A** or **Option B** for standard users.

---

## 🧹 Repository Hygiene Notes (`.crx` & Dataset)

- **Deduplicate `.crx` files:** Compare `journalmetrics.crx`, `V1.0.3.crx`, and `Zipfile.crx` with checksums (`sha256sum *.crx`) and attach release binaries to **GitHub Releases** instead of keeping multiple copies in the root folder.
- **Document dataset provenance & refresh cadence:** Note in `excel_data.xlsx` docs which journal index snapshot/year the workbook reflects and how contributors can regenerate or update it.

---

## ⚠️ Known Limitations & Troubleshooting

- **Unmatched venues:** Spelling variants, abbreviations, newly indexed journals, or proceedings appear under the unmatched bucket or require manual search.
- **Google Scholar markup changes:** Selector updates on Google Scholar can shift badge placement or the **Cited by** anchor.
- **Large workbook load time:** Parsing a large `.xlsx` file in-browser can cause a brief initial delay on first lookup.

---

## 📝 Changelog

- **v1.0.3** — Positioned the floating pie chart dashboard after the **Cited by** section on Google Scholar profile pages.
- **v1.0.2** — Added the dynamic floating pie chart summarizing Q1–Q4 journals, conference papers, and unmatched entries.
- **v1.0.1** — Bug fixes for Google Scholar page compatibility.

---

## 📄 License & Contact

- **License:** Add your `LICENSE` file (e.g., `MIT` or `GPL-3.0`) to the repository root.
- **Support / Store Contact:** Listed on the Chrome Web Store as `shahmirzadi.danyal@gmail.com`.
