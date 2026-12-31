import type { App } from "../app.ts"
import { icon } from "../icons.ts"
import { accents, motionOff, overrideReason, prefs, resetPrefs, savePrefs, type Accent } from "../preferences.ts"
import { dynamicWalls, wallDescriptions, wallGroups, wallpapers, type Wallpaper } from "../wallpaper.ts"
import { avatar, qs } from "../ui.ts"

const toggles = {
  projectIcons: ["展开桌面项目图标", "grid"],
  widgets: ["小组件", "windows"], shortcuts: ["桌面快捷方式", "folder"],
  clock: ["桌面时钟", "focus"], barBackground: ["显示菜单栏背景", "menu"], hour12: ["12 小时制", "sun"],
  reduce: ["减弱动态效果", "activity"], solid: ["降低透明度", "layers"], contrast: ["提高对比度", "contrast"]
} as const
type Toggle = keyof typeof toggles
const themes = { light: "浅色", dark: "深色", system: "自动" } as const
const accentNames: Record<Accent, string> = {
  multicolor: "多色", blue: "蓝色", purple: "紫色", pink: "粉色", red: "红色",
  orange: "橙色", yellow: "黄色", green: "绿色", graphite: "石墨色"
}
export const wallKeys = Object.keys(wallpapers) as Wallpaper[]
const sections = [
  ["appearance", "外观", "contrast"],
  ["wallpaper", "墙纸", "picture"],
  ["desktop", "桌面与时间", "desktop"],
  ["access", "辅助功能", "activity"]
] as const

function toggleRow(key: Toggle) {
  const [name, glyph] = toggles[key]
  return `<button role="switch" data-toggle="${key}" class="setting-row">
    <span class="row-icon">${icon(glyph, 16)}</span><span class="row-label">${name}</span><small hidden></small><i aria-hidden="true"></i>
  </button>`
}

export function themeChoices() {
  return `<div class="themes theme-choices" role="group" aria-label="界面外观">
    ${(Object.keys(themes) as (keyof typeof themes)[]).map(key =>
      `<button data-appearance="${key}" aria-pressed="false">
        <span class="theme-shot shot-${key}" aria-hidden="true"><i></i></span>
        <span class="theme-name">${themes[key]}</span>
      </button>`).join("")}
  </div>`
}

function accentChoices() {
  return `<div class="accent-choices" role="group" aria-label="主题颜色">
    ${accents.map(key =>
      `<button class="accent-choice accent-${key}" data-accent-choice="${key}" aria-label="${accentNames[key]}" title="${accentNames[key]}" aria-pressed="false"><i></i></button>`).join("")}
  </div>`
}

export function shadeControl() {
  return `<label class="shade-control">
    <span class="shade-head">${icon("sun", 16)}<span>壁纸亮度</span></span>
    <span class="shade-rail"><input type="range" min="40" max="100" aria-label="壁纸亮度"><output></output></span>
  </label>`
}

function glassWord(value: number) {
  return value <= 20 ? "通透" : value >= 80 ? "不透明" : value < 45 ? "偏通透" : value > 55 ? "偏不透明" : "均衡"
}

// The system-wide Liquid Glass control, shared by Control Center and Settings.
export function glassControl() {
  return `<label class="glass-control">
    <span class="glass-head">
      <span class="glass-label">Liquid Glass</span>
      <output data-glass-output></output>
    </span>
    <span class="glass-preview" aria-hidden="true">
      <i class="gp-sky"></i>
      <i class="gp-trees"></i>
      <i class="gp-hall"></i>
      <i class="gp-road"></i>
      <span class="gp-tools"><i></i><i></i><i></i><i></i></span>
      <span class="gp-caption"><b>欢迎来到 Apple Park</b><small>在 Mac 上体验 Liquid Glass。</small></span>
    </span>
    <span class="glass-rail">
      <span class="glass-end" aria-hidden="true"></span>
      <input type="range" min="0" max="100" step="1" value="${prefs.glass}" data-glass aria-label="Liquid Glass">
      <span class="glass-end tinted" aria-hidden="true"></span>
    </span>
  </label>`
}

function wallButton(key: Wallpaper, compact: boolean) {
  const dynamic = dynamicWalls.includes(key)
  return `<button data-preset="${key}" aria-pressed="false" title="${wallpapers[key]}">
    <span class="wall-thumb wall-${key}" aria-hidden="true">${dynamic ? "<i></i>" : ""}</span>
    ${compact ? "" : `<span class="wall-name">${wallpapers[key]}</span>`}
  </button>`
}

// Gallery markup mirrors the macOS 27 Wallpaper pane. Control Center asks for
// a compact swatch grid, the Settings and Wallpaper windows for named groups.
export function wallpaperChoices(compact = false) {
  if (compact) {
    return `<div class="wall-choices compact" role="group" aria-label="选择壁纸">${wallKeys.map(key => wallButton(key, true)).join("")}</div>`
  }
  return wallGroups.map(group =>
    `<div class="wall-section"><h4>${group.title}</h4><div class="wall-choices" role="group" aria-label="${group.title}">${group.keys.map(key => wallButton(key, false)).join("")}</div></div>`
  ).join("")
}

export function syncSettings(el: HTMLElement) {
  for (const b of el.querySelectorAll<HTMLButtonElement>("[data-toggle]")) {
    const key = b.dataset.toggle as Toggle
    const reason = overrideReason(key)
    const note = qs("small", b)
    note.hidden = !reason
    note.textContent = reason
    b.disabled = !!reason
    b.setAttribute("aria-checked", String(!!reason || prefs[key]))
  }
  for (const button of el.querySelectorAll<HTMLElement>("[data-appearance], [data-preset]")) {
    const { appearance, preset } = button.dataset
    button.setAttribute("aria-pressed", String(appearance === prefs.theme || preset === prefs.wall))
  }
  for (const button of el.querySelectorAll<HTMLElement>("[data-accent-choice]")) {
    button.setAttribute("aria-pressed", String(button.dataset.accentChoice === prefs.accent))
  }
  for (const input of el.querySelectorAll<HTMLInputElement>("[data-glass]")) {
    input.value = String(prefs.glass)
    input.style.setProperty("--fill", prefs.glass + "%")
    input.setAttribute("aria-valuetext", glassWord(prefs.glass) + "，" + prefs.glass + "%")
    const output = input.closest(".glass-control")?.querySelector("output")
    if (output) output.textContent = glassWord(prefs.glass) + " · " + prefs.glass + "%"
  }
  for (const input of el.querySelectorAll<HTMLInputElement>(".shade-control input")) {
    input.value = String(100 - prefs.shade)
    input.style.setProperty("--fill", input.value + "%")
    input.setAttribute("aria-valuetext", input.value + "%")
    const output = input.closest(".shade-control")?.querySelector("output")
    if (output) output.value = input.value + "%"
  }
  for (const preview of el.querySelectorAll<HTMLElement>("[data-wall-preview]")) {
    preview.className = "wall-preview-big wall-" + prefs.wall
  }
  for (const label of el.querySelectorAll("[data-wall-current]")) label.textContent = wallpapers[prefs.wall]
  for (const label of el.querySelectorAll("[data-wall-desc]")) label.textContent = wallDescriptions[prefs.wall]
  for (const label of el.querySelectorAll("[data-wall-caption]")) label.textContent = wallDescriptions[prefs.wall]
  for (const label of el.querySelectorAll("[data-wall-title]")) label.textContent = wallpapers[prefs.wall]
}

// Compact controls, Settings and Control Center all bind to one preference store.
export function bindSettings(el: HTMLElement) {
  syncSettings(el)
  el.addEventListener("input", event => {
    const target = event.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.matches("[data-glass]")) savePrefs({ glass: target.valueAsNumber })
    else if (target.closest(".shade-control")) savePrefs({ shade: 100 - target.valueAsNumber })
  })
  el.addEventListener("click", event => {
    const button = (event.target as Element).closest("button")
    if (!button) return
    const { appearance, preset, toggle, accentChoice } = button.dataset as {
      appearance?: string; preset?: string; toggle?: string; accentChoice?: string
    }
    if (appearance && Object.hasOwn(themes, appearance)) savePrefs({ theme: appearance as keyof typeof themes })
    if (preset && Object.hasOwn(wallpapers, preset)) savePrefs({ wall: preset as Wallpaper })
    if (toggle && Object.hasOwn(toggles, toggle)) savePrefs({ [toggle]: !prefs[toggle as Toggle] })
    if (accentChoice && (accents as readonly string[]).includes(accentChoice)) savePrefs({ accent: accentChoice as Accent })
  })
}

function bindNavigation(root: HTMLElement) {
  const scroller = qs<HTMLElement>(".settings-scroll", root)
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(".settings-list [data-settings-section]")]
  const pages = [...root.querySelectorAll<HTMLElement>(".settings-page [data-settings-section]")]
  const title = root.closest(".window")?.querySelector<HTMLElement>(".titlebar h2")
  const mark = (id?: string) => buttons.forEach(button => {
    if (button.dataset.settingsSection === id) button.setAttribute("aria-current", "true")
    else button.removeAttribute("aria-current")
    if (button.dataset.settingsSection === id && title) title.textContent = button.querySelector("span:last-child")?.textContent || "系统设置"
  })
  for (const button of buttons) button.addEventListener("click", () => {
    const target = pages.find(section => section.dataset.settingsSection === button.dataset.settingsSection)
    if (!target) return
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 56
    const atBottom = target === pages[pages.length - 1] && top < scroller.scrollHeight - scroller.clientHeight
    scroller.scrollTo({ top: Math.max(0, top), behavior: motionOff() ? "auto" : "smooth" })
    mark(button.dataset.settingsSection)
    if (atBottom) mark(target.dataset.settingsSection)
  })
  scroller.addEventListener("scroll", () => {
    const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
    if (scroller.scrollTop >= max - 2 && pages.length) {
      mark(pages[pages.length - 1]!.dataset.settingsSection)
      return
    }
    const line = scroller.getBoundingClientRect().top + 62
    let active = pages[0]?.dataset.settingsSection
    for (const section of pages) if (section.getBoundingClientRect().top <= line) active = section.dataset.settingsSection
    mark(active)
  }, { passive: true })

  const search = root.querySelector<HTMLInputElement>("[data-settings-search]")
  if (search) {
    const empty = root.querySelector<HTMLElement>("[data-settings-empty]")
    const filter = () => {
      const needle = search.value.trim().toLowerCase()
      let shown = 0
      for (const button of buttons) {
        const label = (button.querySelector("span:last-child")?.textContent || "").toLowerCase()
        const hit = !needle || label.includes(needle)
        button.hidden = !hit
        if (hit) shown++
      }
      if (empty) empty.hidden = shown > 0 || !needle
    }
    search.addEventListener("input", filter)
    search.addEventListener("keydown", event => {
      if (event.key !== "Enter") return
      event.preventDefault()
      const first = buttons.find(button => !button.hidden)
      first?.click()
      search.blur()
    })
  }
  mark(pages[0]?.dataset.settingsSection)
}

export const settingsApp: App = ({ el, notify }) => {
  el.innerHTML = `<div class="settings-shell">
    <aside class="settings-nav" aria-label="设置分类">
      <label class="settings-search">${icon("search", 14)}<input type="search" placeholder="搜索" aria-label="搜索设置" data-settings-search></label>
      <div class="settings-account">${avatar()}<span><b>白玖玄</b><small>本机账户</small></span></div>
      <nav class="settings-list">
        ${sections.map(([id, label, glyph], index) =>
          `<button data-settings-section="${id}"${index === 0 ? ' aria-current="true"' : ""}><span class="nav-icon nav-${id}">${icon(glyph, 15)}</span><span>${label}</span></button>`).join("")}
        <p class="settings-empty" data-settings-empty hidden>没有匹配的设置</p>
      </nav>
    </aside>
    <div class="settings-scroll">
      <div class="settings-page">
        <section data-settings-section="appearance" aria-labelledby="settings-appearance">
          <h3 id="settings-appearance">外观</h3>
          <div class="setting-group appearance-group">
            <div class="setting-row form-row appearance-row">
              <span class="row-label">外观</span>
              ${themeChoices()}
            </div>
            ${glassControl()}
          </div>
          <h3>主题</h3>
          <div class="setting-group">
            <div class="setting-row form-row color-row">
              <span class="row-label">颜色</span>
              ${accentChoices()}
            </div>
            <div class="setting-row form-row">
              <span class="row-label">文本高亮标记颜色</span>
              <span class="row-select"><i class="accent-dot"></i>自动 ${icon("down", 12)}</span>
            </div>
          </div>
        </section>
        <section data-settings-section="wallpaper" aria-labelledby="settings-wallpaper">
          <h3 id="settings-wallpaper">墙纸</h3>
          <div class="setting-group wall-current">
            <span class="wall-preview-big wall-${prefs.wall}" data-wall-preview aria-hidden="true"></span>
            <span class="wall-current-copy">
              <b data-wall-current>${wallpapers[prefs.wall]}</b>
              <small data-wall-desc>${wallDescriptions[prefs.wall]}</small>
              <button class="btn" data-open="wallpapers">打开墙纸窗口</button>
            </span>
          </div>
          ${wallpaperChoices()}
          <h3>壁纸亮度</h3>
          <div class="setting-group">${shadeControl()}</div>
        </section>
        <section data-settings-section="desktop" aria-labelledby="settings-desktop">
          <h3 id="settings-desktop">桌面与时间</h3>
          <div class="setting-group">${toggleRow("projectIcons")}${toggleRow("widgets")}${toggleRow("shortcuts")}${toggleRow("clock")}${toggleRow("barBackground")}${toggleRow("hour12")}</div>
        </section>
        <section data-settings-section="access" aria-labelledby="settings-access">
          <h3 id="settings-access">辅助功能</h3>
          <div class="setting-group">${toggleRow("reduce")}${toggleRow("solid")}${toggleRow("contrast")}</div>
        </section>
        <footer><small>偏好和收藏只存于本浏览器。恢复默认设置会保留收藏。</small><button class="btn" data-reset-settings>恢复默认设置</button></footer>
      </div>
    </div>
  </div>`
  bindSettings(el)
  bindNavigation(el)
  qs("[data-reset-settings]", el).onclick = () => {
    resetPrefs()
    notify("已恢复默认显示，收藏已保留")
  }
  return { onPrefs: () => syncSettings(el) }
}

export const wallpaperApp: App = ({ el }) => {
  el.innerHTML = `<div class="settings-page scenery-page">
    <header>
      <div><h2>墙纸</h2><p data-wall-caption></p></div>
      <button class="btn primary" data-action="scenery">${icon("expand", 15)} 观景模式</button>
    </header>
    <div class="wall-current">
      <span class="wall-preview-big wall-${prefs.wall}" data-wall-preview aria-hidden="true"></span>
      <span class="wall-current-copy">
        <b data-wall-current>${wallpapers[prefs.wall]}</b>
        <small data-wall-desc>${wallDescriptions[prefs.wall]}</small>
      </span>
    </div>
    ${wallpaperChoices()}
    <section class="setting-group">${shadeControl()}</section>
    <footer>
      <small data-scene-note></small>
      <button class="text-btn" data-open="system">数据来源 ${icon("right", 14)}</button>
    </footer>
  </div>`
  bindSettings(el)
  const surface = qs(".wallpaper")
  function describe() {
    const note = qs("[data-scene-note]", el)
    const caption = qs("[data-wall-caption]", el)
    const painted = dynamicWalls.includes(prefs.wall) || prefs.wall === "bridge"
    caption.textContent = wallDescriptions[prefs.wall]
    switch (surface.dataset.engine) {
      case "2d": note.textContent = painted ? "正在使用软件绘制。图形由浏览器逐个形状画出。" : "正在使用软件绘制。山势取自真实高程数据。"; break
      case "css": note.textContent = "浏览器无法使用画布，已切换为简洁背景。"; break
      default: note.textContent = painted ? "图形由浏览器逐个形状绘制，未加载任何图片。" : "山势取自真实高程数据，积雪、晨雾和水面由浏览器绘制。"
    }
  }
  const status = new MutationObserver(describe)
  status.observe(surface, { attributes: true, attributeFilter: ["data-engine"] })
  describe()
  return { onPrefs: () => syncSettings(el), dispose: () => status.disconnect() }
}
