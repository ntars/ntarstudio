[简体中文](README.md) | **English**

# Ntarstudio

## Taycho OS 2.0

This is the Ntarstudio homepage, rebuilt against the macOS 27.3 installation on this Mac: the menu bar, Dock, windows, Control Center and System Settings follow the measured sizes, corner radii and Liquid Glass materials of the system; Settings has a search field, local account, category sidebar and large preview choices. The default wallpaper is the procedurally drawn Golden Gate Strait folded-paper scene (light and dark variants); three more dynamic wallpapers (Tahoe, Iridescence, Macintosh) and five natural landscapes (Golden Gate Bridge plus four lake-and-mountain grades) are painted in code, with a continuous Liquid Glass clarity slider and eight accent colours. Select the 玖 profile card for [@ntars](https://github.com/ntars), repositories and contributions. Expand the desktop project list to browse the three projects, or step through them in the guided tour.

| Featured project | In-browser example | Links |
| --- | --- | --- |
| Ondra | Choose a memory in a scripted conversation | [Website](https://ai.ntars.cn/) · [Repository](https://github.com/ntars/ondra) |
| Serica | Compare a Chinese program with four target languages | [Repository](https://github.com/ntars/serica) |
| Xael | Select a date and view the lunar calendar | [Website](https://x.ntars.cn/) · [Repository](https://github.com/ntars/xael) |

The public GitHub snapshot dated 2026-12-18 shows the three projects Ondra, Serica and Xael only. The examples run locally without contacting an AI model, a compiler or the GitHub API. The browser stores preferences and bookmarks locally.

### Preview and maintenance

- Open `index.html` directly or run `python -m http.server 8000 --bind 127.0.0.1` at the repository root and visit <http://127.0.0.1:8000/>. Serve the single HTML file and retain existing domain verification files. Preserve the inline script bytes so the CSP hash stays valid.
- [Development sources](./taycho/README.md) live in `taycho/`. From there, use Node.js 24 and pnpm 11.25.0 to run `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test` and `pnpm build`. Copy `dist/index.html` to the repository root, then run `node scripts/check-page.mjs ../index.html`.
- The homepage uses native browser APIs and renders the landscape from elevation data. Previous assets, `manifest.json` and `sw.js` remain in the repository. The homepage does not register a service worker. Check the upgrade path in a browser with the previous site cached before deployment.
- Website code follows the [MIT license](./LICENSE). See [third-party notices](./THIRD-PARTY.md) and [sources](./taycho/SOURCES.md) for fonts, elevation data, brand marks and development tools.
