[简体中文](README.md) | **English**

# Ntarstudio

**Repository Description**: Ntarstudio official website: a code-drawn macOS-style desktop homepage for Ondra, Serica and Xael, zero backend. | 星玖工作室官网首页：以代码重绘 macOS 桌面，集中展示空谷 Ondra、行简 Serica 与玄玖灵犀 Xael。

**Topics** (20, English only): `chinese-website` `css` `dark-mode` `frontend` `html` `javascript` `no-dependencies` `no-framework` `ntars` `ntarstudio` `official-website` `portfolio-site` `pwa` `responsive-design` `service-worker` `single-page` `static-site` `studio-website` `vanilla-css` `vanilla-javascript`

**Version**: `2.1.0` (`taycho/package.json`) · **License**: MIT

---

## 1. Project Name and Positioning

**Ntarstudio official homepage**, interface codename **Taycho OS 2.1**. It opens a macOS-style desktop in the browser — menu bar, Dock, windows, Control Center and System Settings, all drawn with native web technologies — to present the studio's three projects: Ondra, Serica and Xael.

- For: visitors, partners, and anyone looking for project entry points and public GitHub data.
- Not for: downloading installers, signing in, or trying the full products (those live on each project's site and repository, see the table in section 3).
- Form: a single-file `index.html` static site with no backend and no tracking scripts.

## 2. Project Overview

The studio wanted a front door that matches the work: not a scrolling landing page, but an operable "system". The shell is rebuilt against macOS 27.3 measured on this Mac — 28pt menu bar, 14pt window corners, 20pt Dock and widget corners with Liquid Glass materials; Settings ships a search field, local account, category sidebar and large icon rows. Wallpapers are painted shape by shape in the browser (four dynamic wallpapers and five natural landscapes, light and dark), with a continuous Liquid Glass clarity slider and eight accent colours.

In-page examples run locally: Ondra uses a scripted conversation, Serica compares a Chinese program with four target languages, and Xael converts lunar dates with the browser `Intl` API. No model, compiler or GitHub API is contacted. GitHub data is a checked-in public snapshot dated 2026-12-18.

| Featured project | In-browser example | Links |
| --- | --- | --- |
| Ondra | Choose a memory in a scripted conversation | [Website](https://ai.ntars.cn/) · [Repository](https://github.com/ntars/ondra) |
| Serica | Compare a Chinese program with four target languages | [Repository](https://github.com/ntars/serica) |
| Xael | Select a date and view the lunar calendar | [Website](https://x.ntars.cn/) · [Repository](https://github.com/ntars/xael) |

## 3. Core Features

| Module | Capability |
|---|---|
| Desktop shell | Menu bar (clock, Control Center, search), Dock (minimise, running indicator), windows (drag, snap left/right/top, double-click maximise), desktop context menu |
| System Settings | Appearance (light/dark), Liquid Glass clarity, eight accent colours, nine wallpapers, widget and clock visibility, 12-hour clock, accessibility (reduce motion, reduce transparency, increase contrast) |
| Control Center | Theme, wallpaper, brightness and clarity tiles |
| Profile card | Select the 玖 card for Bai Jiuxuan ([@ntars](https://github.com/ntars)): GitHub overview, contribution calendar by date, repositories filtered by language and text |
| Project gallery | Browse by category, search, bookmark, list/grid toggle; details include description, licence, dates and external repository links |
| Guided tour | Step through the three featured projects with local interactive examples |
| Observation mode | Double-click empty desktop or open from Control Center; switch lighting, return to desktop |
| Built-in apps | Calendar (Gregorian 1901–2099 with lunar dates), terminal (site commands only), search (Ctrl/⌘ + K) |
| Degradation | Readable no-script version without JavaScript; Canvas 2D draws the same graphics without WebGL 2; gradient background when canvas is also disabled |

## 4. Core Characteristics

- **Zero backend**: plain static files; works on any static host or local file.
- **Zero runtime dependencies**: the packed site script runs directly in the browser; no framework, CDN or third-party runtime.
- **Single-file output**: `index.html` is about 2.0 MB with four WOFF2 fonts, elevation data and project data embedded.
- **Shareable fragments**: `#/projects/Ondra`, `#/github/repos`, `#/github/activity`, `#/tour/Serica`, `#/calendar/2026-12-14`.
- **Local storage**: preferences and bookmarks live in `localStorage` (key `ntars.taycho.desktop.v1`) and are never uploaded.
- **CSP hash check**: build computes hashes of inline scripts and the page verifies its own scripts via CSP; hosts must not rewrite inline scripts.
- **Bilingual docs**: Chinese primary (`README.md`), English mirror (`README.en.md`).

## 5. Design Details and Engineering Trade-offs

1. **Single file over code splitting**: embedding fonts and data gives "open one file, everything works"; the cost is a ~2 MB HTML, acceptable for a low-traffic site.
2. **No framework**: native HTML/CSS/TypeScript with WebGL 2/Canvas 2D avoids runtime dependencies and version rot; the cost is writing window management, motion and theming by hand.
3. **No Service Worker**: the new homepage registers none, avoiding stale-cache upgrades from the old site; legacy `manifest.json`, `sw.js` and `assets/` remain in the repository. Re-check cache upgrades in a browser that visited the old site before deploying.
4. **Wallpapers drawn in code**: Golden Gate Strait, Tahoe, Iridescence, Macintosh and the Golden Gate Bridge are painted shape by shape; the four lake-and-mountain grades share one elevation dataset (`taycho/src/content/teton.dem`, Mapzen Skadi / USGS 3DEP).
5. **Font subsetting**: Noto Sans SC and Noto Serif SC are subset to the site's glyphs; Figtree and Newsreader are Fontsource 5.3.1 variable fonts; all four are embedded as WOFF2 with their OFL licences.
6. **Data snapshot, not live API**: GitHub data is embedded offline to avoid rate limits and third-party availability; the cost is running the refresh script after the snapshot date.
7. **Accessibility follows the system**: when the OS asks for reduced motion, reduced transparency or increased contrast, the matching switch explains why and applies, instead of pretending a manual toggle overrides it.

## 6. Tech Stack and Dependency List

| Category | Choice | Note |
|---|---|---|
| Runtime | Native HTML / CSS / TypeScript / WebGL 2 / Canvas 2D | No third-party runtime dependencies |
| Language | TypeScript 5.9.3 (strict) | Development only |
| Build | esbuild 0.27.4 + custom `taycho/scripts/build.mjs` | Emits single-file `dist/index.html` |
| Test | Node built-in `node:test` + Playwright 1.59.1 | Unit tests and three-engine browser regression |
| Package manager | pnpm 11.25.0 | Lockfile `taycho/pnpm-lock.yaml` |
| Runtime requirement | Node.js ≥ 22.18 (24 LTS recommended) | Development and build only |

Licences for fonts, terrain data and tools are in [`THIRD-PARTY.md`](./THIRD-PARTY.md); graphic sources in [`taycho/SOURCES.md`](./taycho/SOURCES.md).

## 7. Installation and Deployment

**Just open it**: open `index.html` from the repository root, or serve locally:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# visit http://127.0.0.1:8000/
```

**Deploy**: serve the root `index.html` (GitHub Pages, object storage or any static host) and keep the domain verification file `baidu_verify_codeva-C4tp7NQbk5.html`.

- Do not let the host rewrite inline scripts or inject third-party scripts; that breaks CSP hashes and blocks the page script.
- HTTPS and Brotli/Gzip compression are recommended.
- Keep the original UTF-8 bytes; no auto-formatting.

## 8. Quick Start

Edit sources from `taycho/`:

```sh
cd taycho
pnpm install --frozen-lockfile
pnpm dev            # watches src, refresh manually; default http://127.0.0.1:4173/
pnpm check          # TypeScript strict check
pnpm test           # data integrity, calendar and window geometry unit tests
pnpm build          # emits dist/index.html with script hashes and resource checks
cp dist/index.html ../index.html
node scripts/check-page.mjs ../index.html   # re-check and print SHA-256
```

Installing dependencies and Playwright browsers needs network; opening the finished HTML does not need Node.

## 9. Configuration

There is no runtime config file after build; adjustable inputs live in sources and browser storage:

| Item | Location | Note |
|---|---|---|
| Site data | `taycho/src/content/projects.ts`, `taycho/src/apps/profile.ts` | Project copy, categories, tags, featured order, contacts |
| GitHub snapshot | `taycho/src/content/github.json` | Verified public data refreshed by `pnpm refresh` |
| Build switches | `taycho/scripts/build.mjs` | Script hashes, image limits, font embedding |
| Visitor preferences | `localStorage` key `ntars.taycho.desktop.v1` | Appearance, clarity, accent, wallpaper, bookmarks; never uploaded |
| Local preview port | `PORT` environment variable | `pnpm dev` defaults to 4173 |

## 10. API and Module Reference

The only public contracts are URL fragments (deep links) and the storage key; see [`docs/api.md`](./docs/api.md). Source wiring is in [`docs/architecture.md`](./docs/architecture.md).

| Interface | Example | Note |
|---|---|---|
| Project detail fragment | `#/projects/Ondra` | Open a given project |
| GitHub view fragment | `#/github/repos`, `#/github/activity` | Repository list / contribution calendar |
| Tour fragment | `#/tour/Serica` | Enter the tour at a given project |
| Calendar fragment | `#/calendar/2026-12-14` | Open a given date |
| Local storage | `ntars.taycho.desktop.v1` | Appearance, wallpaper, bookmarks and other preferences |

Filter text, window positions and simulated terminal input are not encoded into fragments.

## 11. Repository Layout

```text
.
├── index.html                  Finished single file (built from taycho, copied to root)
├── manifest.json · sw.js       Legacy PWA files (kept)
├── assets/                     Legacy static assets (kept)
├── baidu_verify_codeva-C4tp7NQbk5.html   Domain verification file
├── taycho/                     Development sources
│   ├── src/                    app.ts / apps/ / content/ / styles/ / shell.ts ...
│   ├── scripts/                build.mjs / check-page.mjs / preview.mjs / refresh.mjs ...
│   ├── tests/                  *.test.mjs unit tests and browser.mjs regression
│   ├── fonts/                  Four WOFF2 fonts with licence texts
│   └── README.md · SOURCES.md  Maintenance guide and graphic sources
├── docs/                       architecture.md / api.md / naming.md / release.md
├── .github/                    PR and issue templates
├── README.md · README.en.md
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md
├── THIRD-PARTY.md · LICENSE · CHANGELOG.md
```

## 12. Performance

| Metric | Result | Condition |
|---|---|---|
| Artifact size | About 2.0 MB (single file with embedded fonts and elevation) | Measured on `index.html` |
| Third-party runtime requests | 0 | Site script inline; fonts and data embedded |
| Cold start | Desktop interactive after first-screen script runs | Full desktop requires JavaScript |
| Wallpaper drawing | Four dynamic wallpapers and five landscapes painted from shapes; four mountain grades share one elevation dataset | Falls back to Canvas 2D without WebGL 2 |
| Build | Single esbuild pass, seconds | Order of magnitude only |

## 13. Security and Privacy

- No backend, accounts, forms, login or tracking scripts. The online site loads once, then can be used offline for the rest of the session (no offline cache service).
- Data stays local: preferences and bookmarks only in `localStorage`; private mode or strict local-file policies may block persistence, in which case the session still works.
- The page verifies inline script hashes via CSP; it calls no external model, compiler or GitHub API.
- External sites are only visited after the visitor clicks a link; the in-page terminal interprets site commands only and never runs system programs.
- Vulnerability reports: [`SECURITY.md`](./SECURITY.md).

## 14. Compatibility

| Item | Support |
|---|---|
| Browsers | Current Chrome, Edge, Firefox, Safari (desktop and mobile) |
| Required capabilities | JavaScript (a readable fallback appears without it); WebGL 2 optional, Canvas 2D fallback when missing |
| Lunar calendar | Browser `Intl` Chinese Calendar; Gregorian range 1901–2099 |
| Mobile | Single-window view on narrow screens; expanding projects temporarily hides profile card and shortcuts; tall content scrolls |
| Offline | Local file opens directly; online site usable offline after the first load |

## 15. Known Issues and Limitations

- GitHub data is a public snapshot dated 2026-12-18, not live; contribution counts differ from commit counts; push times are shown in UTC.
- In-page examples are local demos (scripted conversation, sample code, lunar conversion) without a real model or compiler; product capability is defined by each project.
- Browser automation covers keys, clicks and simulated touch/gestures; it does not replace physical phones, real GPU performance or screen-reader acceptance.
- Storage, clipboard and mail-launch policies differ between browsers; private mode or strict local-file policies do not persist preferences.
- Legacy `manifest.json` and `sw.js` stay in the repository but are not registered; check cache upgrade paths before publishing.
- Wallpapers and landscapes are procedural illustrations, not weather or mapping data.

## 16. Changelog

Current version **2.1.0**. See [`CHANGELOG.md`](./CHANGELOG.md); 2.1 rebuilt the shell and Settings and expanded wallpapers and landscapes, 2.0 was the previous baseline. The single version source is `taycho/package.json`; release rules in [`docs/release.md`](./docs/release.md).

## 17. Roadmap

- Keep the public-data refresh script (`pnpm refresh`) routine.
- Continue closing accessibility and mobile interaction gaps.
- Evaluate keeping or removing the legacy PWA files.
- Plans only, not commitments; actual state follows `main`.

## 18. Contributing

Contribution flow, branching, Conventional Commits and self-check list: [`CONTRIBUTING.md`](./CONTRIBUTING.md). Code of conduct: [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md). Use the repository issue and PR templates.

## 19. Copyright and License

Copyright © 2024–2026 Ntarstudio. Website code is under the [MIT license](./LICENSE) (full text in [`LICENSE`](./LICENSE)).

## 20. THIRD-PARTY.md Compliance Statement

Licences and copyright notices for fonts, terrain data, brand marks and development tools are summarised in [`THIRD-PARTY.md`](./THIRD-PARTY.md); graphic sources and redistribution requirements are in [`taycho/SOURCES.md`](./taycho/SOURCES.md). This section does not replace `THIRD-PARTY.md`.

---

## Related Files

- Architecture: [`docs/architecture.md`](./docs/architecture.md) · Public contracts: [`docs/api.md`](./docs/api.md)
- Naming: [`docs/naming.md`](./docs/naming.md) · Release process: [`docs/release.md`](./docs/release.md)
- Development sources: [`taycho/README.md`](./taycho/README.md) · Graphic sources: [`taycho/SOURCES.md`](./taycho/SOURCES.md)
- Changelog: [`CHANGELOG.md`](./CHANGELOG.md)
- Contributing: [`CONTRIBUTING.md`](./CONTRIBUTING.md) · Code of conduct: [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) · Security: [`SECURITY.md`](./SECURITY.md)
- Third-party notices: [`THIRD-PARTY.md`](./THIRD-PARTY.md) · Licence text: [`LICENSE`](./LICENSE)
- Chinese version: [`README.md`](./README.md)
