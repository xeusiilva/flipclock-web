<div align="center">

<img src="assets/banner_en.png" alt="Flip Clock — Workstation Pro" width="100%" />

# ⏱️ Flip Clock — Workstation Pro (Web & PWA)

**3D flip clock, Pomodoro, Deadline, Alarms, and Focus Sounds right in the browser — installable as a PWA.**

Public standalone build of **Flip Clock Workstation Pro** (hosted on GitHub Pages): bilingual UI (PT-BR / EN), **local-first** execution, offline support, and OLED burn-in protection.

[![Live](https://img.shields.io/badge/live-GitHub%20Pages-22c55e)](https://xeusiilva.github.io/flipclock-web/)
[![PWA](https://img.shields.io/badge/PWA-installable%20offline-3b82f6)](#install-as-pwa)
[![UI](https://img.shields.io/badge/UI-HTML%20%2B%20CSS%20%2B%20JS-0078D4)](#features)
[![Local-First](https://img.shields.io/badge/runtime-local--first-2FBF9B)](#privacy--white-label)
[![Languages](https://img.shields.io/badge/languages-PT--BR%20%7C%20EN-8E8AEA)](#highlights)

[Português (BR)](README.md) · **English**

</div>

---

## ✨ Highlights
- **Mechanical 3D flip clock in the browser:** zero heavy frameworks, zero build step, instant load.
- **3 integrated card modes:** Clock (`HH:MM:SS`), Pomodoro (`MM:SS`), and Deadline (`DD:HH:MM`) with `1`, `2`, and `3` shortcuts.
- **Offline Focus Sound Mixer:** 5 synthesized Web Audio API channels with no external MP3 files.
- **Offline PWA:** `manifest.webmanifest` + Service Worker (`Stale-While-Revalidate`) for instant offline startup.

## 🚀 What makes it different
- **Alarms with snooze (`5 min`):** multiple reminders with audio alerts persisted in `localStorage`.
- **Live Deadline badge:** subtle countdown on the main screen that pulses red at ≤ 60 minutes remaining.
- **Distraction-free focus:** top bar and bottom dock auto-hide together when idle and return in sync on mouse movement.
- **OLED protection + Wake Lock:** subtle pixel shift plus a 3-mode screen keep-awake selector.
- **Instant bilingual UX:** switch between PT-BR (`24H`) and EN (`12H AM/PM`) with persistent settings.

## 🧩 Features
| Group | Capabilities |
| --- | --- |
| **Display Modes** | Clock · Pomodoro (inline play/pause) · Deadline with presets & cancel |
| **Ambient Audio** | Rain (`rain`) · Fireplace (`fire`) · Waves (`waves`) · Cafe (`cafe`) · Brown Noise (`brown`) |
| **Productivity** | Daily Focus · Alarms with snooze (`5 min`) · Picture-in-Picture · Night Dimmer |
| **Global Widgets** | World Clock (up to 2 cities, 66 IANA timezones) · Optional Weather (Open-Meteo) · Date |
| **Visibility & Themes** | Eye popover + Zen Mode · 7 themes (`pure-dark`, `dark`, `light`, `green`, `blue`, `red`, `orange`) |

## ⚡ Quick start
1. **Open live** → visit [xeusiilva.github.io/flipclock-web](https://xeusiilva.github.io/flipclock-web/).
2. **Switch modes** → use the bottom dock or keys `1` (Clock), `2` (Pomodoro), and `3` (Deadline).
3. **Customize** → click the gear icon for themes, language (PT-BR / EN), `12H/24H` format, weather, and Wake Lock.

## 📲 Install as PWA
- **Chrome / Edge (Desktop & Android):** open the URL and click **Install app** in the address bar or menu.
- **Safari (iOS / iPadOS):** tap **Share → Add to Home Screen**.

## 📁 Repository layout
| Path | Purpose |
| --- | --- |
| `index.html` | Full UI markup with SEO, Open Graph tags, and Service Worker registration |
| `sw.js` | Service Worker (`Network-First` HTML/JS/CSS + `SWR` other assets) with offline precache |
| `manifest.webmanifest` | PWA manifest (`standalone`, theme colors, and icons) |
| `css/` | `style.css` — 3D flip card styles, themes, dock, modals, and responsive layout |
| `js/` | Modular classic scripts (`i18n.js`, `app.js`, `audio.js`, `world-clock.js`, `wake-lock.js`, `scenes.js`, `stats.js`) |
| `assets/` | Visual identity (`favicon.svg`, `icon-192.png`, `icon-512.png`, `banner_*.png`, `og-image.png`) |
| `docs/` | `CHANGELOG_HISTORICO.md` — consolidated delivery and decision history |
| `SECURITY.md` | Privacy policy and white-label scope for this public repository |

## 🔒 Privacy & White-Label
- Runs **local-first**, with no telemetry, no accounts, and no server storage (settings stay in `localStorage`).
- The only optional external requests are **Google Fonts** (typography) and **Open-Meteo** (live weather when enabled; never cached by the Service Worker).
- This repository contains **only public sanitized static web assets**, with no operational data, internal scripts, or desktop host code.

## 🛠️ Troubleshooting
| Issue | What to do |
| --- | --- |
| Old version stuck in cache after update | Hard reload with `Ctrl+Shift+R` (or clear site data to refresh `sw.js`). |
| Weather doesn't update | Check access to `api.open-meteo.com` or hide the widget via the eye icon. |
| Screen turns off with Wake Lock enabled | Switch keep-awake mode (Native API / Loop Video) from the header control. |

## Changelog & Security
- Consolidated history in [docs/CHANGELOG_HISTORICO.md](docs/CHANGELOG_HISTORICO.md) (PT-BR) and [closed Issues](../../issues?q=is%3Aissue+is%3Aclosed).
- Privacy policy and reporting instructions in [SECURITY.md](SECURITY.md).
