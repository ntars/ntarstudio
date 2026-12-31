import type { App } from "../app.ts"
import { icon, type Glyph } from "../icons.ts"
import {
  accents, dockIconSize, motionOff, networkOnline, overrideReason, prefs, resetPrefs, savePrefs,
  type Accent, type Preferences
} from "../preferences.ts"
import { dynamicWalls, wallDescriptions, wallGroups, wallpapers, type Wallpaper } from "../wallpaper.ts"
import { avatar, qs } from "../ui.ts"

const toggles = {
  projectIcons: ["展开桌面项目图标", "grid"],
  widgets: ["小组件", "windows"], shortcuts: ["桌面快捷方式", "folder"],
  clock: ["桌面时钟", "focus"], hour12: ["12 小时制", "sun"],
  barBackground: ["显示菜单栏背景", "menu"], autoHideBar: ["自动隐藏和显示菜单栏", "menu"],
  dockAutoHide: ["自动隐藏和显示程序坞", "desktop"], bounce: ["弹跳打开应用程序", "activity"],
  indicators: ["为打开的应用程序显示指示点", "grid"], wallTint: ["基于墙纸颜色调整窗口背景色调", "picture"],
  reduce: ["减弱动态效果", "activity"], solid: ["降低透明度", "layers"], contrast: ["提高对比度", "contrast"]
} as const
type Toggle = keyof typeof toggles
const menuToggles = {
  menuNetwork: ["Wi‑Fi 与网络", "wifi", "blue"],
  menuSearch: ["搜索", "search", "gray"],
  menuControl: ["控制中心", "sliders", "gray"],
  menuBattery: ["电池", "battery", "green"],
  menuClock: ["日期与时间", "focus", "gray"]
} as const satisfies Record<string, [string, Glyph, string]>
type MenuToggle = keyof typeof menuToggles
const themes = { light: "浅色", dark: "深色", system: "自动" } as const
const accentNames: Record<Accent, string> = {
  multicolor: "多色", blue: "蓝色", purple: "紫色", pink: "粉色", red: "红色",
  orange: "橙色", yellow: "黄色", green: "绿色", graphite: "石墨色"
}
const fitNames = { fill: "充满屏幕", fit: "适应屏幕" } as const
const minimizeNames = { genie: "神奇效果", scale: "缩放效果" } as const
const positionNames = { bottom: "底部", left: "左侧", right: "右侧" } as const
const iconStyleNames = { light: "浅色", dark: "深色", system: "自动" } as const
const markerNames = { auto: "自动", yellow: "黄色", green: "绿色", blue: "蓝色", pink: "粉色", purple: "紫色" } as const
const sidebarNames = { small: "小", medium: "中", large: "大" } as const
const scrollbarNames = { auto: "根据鼠标或触控板自动显示", scrolling: "滚动时", always: "始终" } as const

export const wallKeys = Object.keys(wallpapers) as Wallpaper[]
const sections = [
  ["appearance", "外观", "contrast"],
  ["wallpaper", "墙纸", "picture"],
  ["desktop", "桌面与程序坞", "desktop"],
  ["menubar", "菜单栏", "menu"],
  ["access", "辅助功能", "access"]
] as const
const sectionName = (id: string) => sections.find(entry => entry[0] === id)?.[1] ?? "系统设置"

const options = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")

function toggleRow(key: Toggle) {
  const [name] = toggles[key]
  return `<button role="switch" data-toggle="${key}" class="setting-row">
    <span class="row-label">${name}</span><small hidden></small><i aria-hidden="true"></i>
  </button>`
}
function menuToggleRow(key: MenuToggle) {
  const [name, glyph, tone] = menuToggles[key]
  return `<button role="checkbox" data-toggle="${key}" class="setting-row menu-item-row" aria-checked="false">
    <span class="row-check" aria-hidden="true">${icon("check", 12)}</span>
    <span class="row-icon tone-${tone}">${icon(glyph, 16)}</span>
    <span class="row-label">${name}</span>
  </button>`
}
function selectRow(label: string, pref: keyof Preferences, map: Record<string, string>) {
  return `<label class="setting-row form-row">
    <span class="row-label">${label}</span>
    <span class="setting-select-wrap"><select class="setting-select" data-pref="${pref}" aria-label="${label}">${options(map)}</select></span>
  </label>`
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
      `<button class="accent-choice accent-${key}" data-accent-choice="${key}" aria-label="${accentNames[key]}" title="${accentNames[key]}" aria-pressed="false"><i></i><span class="accent-name">${accentNames[key]}</span></button>`).join("")}
  </div>`
}

function iconStyleChoices() {
  return `<div class="segmented" role="group" aria-label="图标与小组件样式">
    ${(Object.keys(iconStyleNames) as (keyof typeof iconStyleNames)[]).map(key =>
      `<button data-icon-style-choice="${key}" aria-pressed="false">${iconStyleNames[key]}</button>`).join("")}
  </div>`
}

export function shadeControl() {
  return `<label class="shade-control">
    <span class="shade-head">${icon("sun", 16)}<span>壁纸亮度</span></span>
    <span class="shade-rail"><input type="range" min="40" max="100" aria-label="壁纸亮度"><output></output></span>
  </label>`
}

const slides = [
  { art: "park", title: "欢迎来到 Apple Park", desc: "Apple Park，加利福尼亚，库比蒂诺。了解 Apple Park 的设计与历史，领略其独特的自然之美。" },
  { art: "facade", title: "建筑", desc: "Apple Park 专为漫步与探索而建。创新的设计元素彰显了开放性及其与自然的联结。" },
  { art: "pond", title: "池塘", desc: "这里树木环绕，水波拍岸，是园区最宁静的一隅。" },
  { art: "rainbow", title: "彩虹", desc: "彩虹是 Apple Park 最具标志性的景观之一，每个看到的人都心怀喜悦。" }
] as const

function glassPreview() {
  return `<div class="glass-preview" data-glass-preview>
    <div class="gp-track">
      ${slides.map((slide, index) => `<figure class="gp-slide gp-${slide.art}" role="tabpanel" aria-label="${slide.title}"${index ? ' aria-hidden="true"' : ""}>
        <span class="gp-scene" aria-hidden="true"><i></i><b></b><em></em></span>
        <figcaption class="gp-caption"><b>${slide.title}</b><small>${slide.desc}</small></figcaption>
      </figure>`).join("")}
    </div>
    <span class="gp-tools" aria-hidden="true">
      <i class="gp-pill gp-share">${icon("share", 14)}</i>
      <i class="gp-pill gp-round">${icon("more", 14)}</i>
      <i class="gp-pill gp-round">${icon("copy", 14)}</i>
      <i class="gp-pill gp-search">${icon("search", 14)}<span>搜索</span></i>
    </span>
    <div class="gp-dots" role="tablist" aria-label="Liquid Glass 预览页">
      ${slides.map((slide, index) => `<button role="tab" data-gp-dot="${index}" aria-label="${slide.title}" aria-selected="${index === 0}"></button>`).join("")}
    </div>
  </div>`
}

// The system-wide Liquid Glass control, shared by Control Center and Settings.
export function glassControl(compact = false) {
  return `<div class="glass-control${compact ? " compact" : ""}">
    <span class="glass-head">
      <span class="glass-label">Liquid Glass</span>
      <span class="glass-sub">色调值</span>
    </span>
    ${compact ? "" : glassPreview()}
    <span class="glass-rail">
      <span class="glass-end clear-end" aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="3.5" width="12" height="12" rx="3.2"/><rect x="8.5" y="8.5" width="12" height="12" rx="3.2"/></svg></span>
      <input type="range" min="0" max="100" step="1" value="${prefs.tint}" data-glass aria-label="Liquid Glass 色调值">
      <span class="glass-end tinted" aria-hidden="true"><svg width="19" height="13" viewBox="0 0 24 16" fill="none"><rect x="1" y="1.5" width="22" height="13" rx="6.5" fill="currentColor" opacity=".9"/><rect x="4" y="4.5" width="10" height="7" rx="3.5" fill="#fff" opacity=".4"/></svg></span>
    </span>
  </div>`
}

function wallBadges(key: Wallpaper) {
  const live = dynamicWalls.includes(key)
  return `<span class="wall-badges" aria-hidden="true"><i class="wall-badge ${live ? "live" : "media"}"></i><i class="wall-badge dl"></i></span>`
}

function wallButton(key: Wallpaper, compact: boolean) {
  const label = wallpapers[key]
  return `<button data-preset="${key}" aria-pressed="false" title="${label}">
    <span class="wall-thumb wall-${key}" aria-hidden="true">${compact ? "" : wallBadges(key)}</span>
    ${compact ? "" : `<span class="wall-name">${label}</span>`}
  </button>`
}

// Gallery markup mirrors the macOS 27 Wallpaper pane. Control Center asks for
// a compact swatch grid, the Settings and Wallpaper windows for named groups.
export function wallpaperChoices(compact = false) {
  if (compact) {
    return `<div class="wall-choices compact" role="group" aria-label="选择壁纸">${wallKeys.map(key => wallButton(key, true)).join("")}</div>`
  }
  return wallGroups.map(group =>
    `<div class="wall-section">
      <h4><span>${group.title}</span><small>${group.keys.length}</small></h4>
      <div class="wall-choices" role="group" aria-label="${group.title}">${group.keys.map(key => wallButton(key, false)).join("")}</div>
    </div>`
  ).join("")
}

function wallCurrentCard() {
  return `<div class="wall-current">
    <span class="wall-preview-big wall-${prefs.wall}" data-wall-preview aria-hidden="true"></span>
    <div class="wall-current-copy">
      <div class="wall-current-head">
        <span class="wall-title"><b data-wall-current>${wallpapers[prefs.wall]}</b></span>
        <span class="setting-select-wrap"><select class="setting-select" data-pref="fit" aria-label="充满屏幕或适应屏幕">${options(fitNames)}</select></span>
      </div>
      <div class="wall-brightness">${shadeControl()}</div>
    </div>
  </div>`
}

function wallpaperPane() {
  return `${wallCurrentCard()}${wallpaperChoices()}`
}

export function syncSettings(el: HTMLElement) {
  for (const b of el.querySelectorAll<HTMLButtonElement>("[data-toggle]")) {
    const key = b.dataset.toggle as keyof Preferences
    const reason = overrideReason(key)
    const note = b.querySelector("small")
    if (note) {
      note.hidden = !reason
      note.textContent = reason
    }
    if (reason) b.disabled = true
    else b.disabled = false
    b.setAttribute("aria-checked", String(!!reason || !!prefs[key]))
  }
  for (const button of el.querySelectorAll<HTMLElement>("[data-appearance], [data-preset]")) {
    const { appearance, preset } = button.dataset
    button.setAttribute("aria-pressed", String(appearance === prefs.theme || preset === prefs.wall))
  }
  for (const button of el.querySelectorAll<HTMLElement>("[data-accent-choice]")) {
    button.setAttribute("aria-pressed", String(button.dataset.accentChoice === prefs.accent))
  }
  for (const button of el.querySelectorAll<HTMLElement>("[data-icon-style-choice]")) {
    button.setAttribute("aria-pressed", String(button.dataset.iconStyleChoice === prefs.iconStyle))
  }
  for (const button of el.querySelectorAll<HTMLElement>("[data-connect]")) {
    const key = button.dataset.connect as "wifi" | "bluetooth" | "airdrop"
    button.setAttribute("aria-pressed", String(!!prefs[key]))
    if (key === "wifi") {
      const state = networkOnline() ? "已连接" : prefs.wifi ? "无互联网连接" : "已关闭"
      button.setAttribute("aria-label", "Wi‑Fi，" + state)
      const small = button.querySelector("small")
      if (small) small.textContent = state
    }
  }
  for (const input of el.querySelectorAll<HTMLInputElement>("[data-glass]")) {
    input.value = String(prefs.tint)
    input.style.setProperty("--fill", prefs.tint + "%")
    input.setAttribute("aria-valuetext", prefs.tint === 0 ? "最清透" : prefs.tint === 100 ? "最着色" : `${prefs.tint}%`)
  }
  for (const input of el.querySelectorAll<HTMLInputElement>(".shade-control input")) {
    input.value = String(100 - prefs.shade)
    input.style.setProperty("--fill", input.value + "%")
    input.setAttribute("aria-valuetext", input.value + "%")
    const output = input.closest(".shade-control")?.querySelector("output")
    if (output) output.value = input.value + "%"
  }
  for (const input of el.querySelectorAll<HTMLInputElement>("[data-dock-size]")) {
    input.value = String(prefs.dockSize)
    input.style.setProperty("--fill", (prefs.dockSize * 100).toFixed(1) + "%")
    input.setAttribute("aria-valuetext", dockIconSize() + " 像素")
  }
  for (const input of el.querySelectorAll<HTMLInputElement>("[data-dock-magnify]")) {
    input.value = String(prefs.dockMagnify)
    input.style.setProperty("--fill", (prefs.dockMagnify * 100).toFixed(1) + "%")
    input.setAttribute("aria-valuetext", prefs.dockMagnify === 0 ? "关闭" : Math.round(52 * (1 + prefs.dockMagnify * 1.25)) + " 像素")
  }
  for (const input of el.querySelectorAll<HTMLInputElement>("[data-brightness]")) {
    input.value = String(prefs.brightness)
    input.style.setProperty("--fill", prefs.brightness + "%")
    input.setAttribute("aria-valuetext", prefs.brightness + "%")
  }
  for (const output of el.querySelectorAll<HTMLElement>("[data-brightness-output]")) output.textContent = prefs.brightness + "%"
  for (const select of el.querySelectorAll<HTMLSelectElement>("select[data-pref]")) {
    const key = select.dataset.pref as keyof Preferences
    select.value = String(prefs[key])
  }
  for (const preview of el.querySelectorAll<HTMLElement>("[data-wall-preview]")) {
    const kind = preview.dataset.wallPreview === "jump" ? "wall-jump-thumb" : "wall-preview-big"
    preview.className = kind + " wall-" + prefs.wall
  }
  for (const label of el.querySelectorAll("[data-wall-current]")) label.textContent = wallpapers[prefs.wall]
  for (const label of el.querySelectorAll("[data-wall-desc]")) label.textContent = wallDescriptions[prefs.wall]
  for (const label of el.querySelectorAll("[data-wall-caption]")) label.textContent = wallDescriptions[prefs.wall]
  for (const label of el.querySelectorAll("[data-wall-title]")) label.textContent = wallpapers[prefs.wall]
  for (const label of el.querySelectorAll("[data-cc-network]")) label.textContent = networkOnline() ? "浏览器在线" : "当前离线"
}

const stringPrefs = new Set<keyof Preferences>([
  "dockPosition", "minimize", "fit", "iconStyle", "marker", "sidebarIcons", "scrollbars"
])

// Compact controls, Settings and Control Center all bind to one preference store.
export function bindSettings(el: HTMLElement) {
  syncSettings(el)
  el.addEventListener("input", event => {
    const target = event.target
    if (!(target instanceof HTMLInputElement)) return
    if (target.matches("[data-glass]")) savePrefs({ tint: target.valueAsNumber })
    else if (target.closest(".shade-control")) savePrefs({ shade: 100 - target.valueAsNumber })
    else if (target.matches("[data-dock-size]")) savePrefs({ dockSize: target.valueAsNumber })
    else if (target.matches("[data-dock-magnify]")) savePrefs({ dockMagnify: target.valueAsNumber })
    else if (target.matches("[data-brightness]")) savePrefs({ brightness: target.valueAsNumber })
  })
  el.addEventListener("change", event => {
    const target = event.target
    if (!(target instanceof HTMLSelectElement) || !target.matches("select[data-pref]")) return
    const key = target.dataset.pref as keyof Preferences
    if (!stringPrefs.has(key)) return
    savePrefs({ [key]: target.value } as Partial<Preferences>)
  })
  el.addEventListener("click", event => {
    const button = (event.target as Element).closest("button")
    if (!button) return
    const { appearance, preset, toggle, accentChoice, iconStyleChoice, connect } = button.dataset as {
      appearance?: string; preset?: string; toggle?: string; accentChoice?: string; iconStyleChoice?: string; connect?: string
    }
    if (appearance && Object.hasOwn(themes, appearance)) savePrefs({ theme: appearance as keyof typeof themes })
    if (preset && Object.hasOwn(wallpapers, preset)) savePrefs({ wall: preset as Wallpaper })
    if (toggle && (Object.hasOwn(toggles, toggle) || Object.hasOwn(menuToggles, toggle))) {
      const key = toggle as Toggle | MenuToggle
      savePrefs({ [key]: !prefs[key] } as Partial<Preferences>)
    }
    if (accentChoice && (accents as readonly string[]).includes(accentChoice)) savePrefs({ accent: accentChoice as Accent })
    if (iconStyleChoice && Object.hasOwn(iconStyleNames, iconStyleChoice)) savePrefs({ iconStyle: iconStyleChoice as Preferences["iconStyle"] })
    if (connect && ["wifi", "bluetooth", "airdrop"].includes(connect)) {
      const key = connect as "wifi" | "bluetooth" | "airdrop"
      savePrefs({ [key]: !prefs[key] } as Partial<Preferences>)
    }
  })
}

function bindGlassPreview(root: HTMLElement) {
  const preview = root.querySelector<HTMLElement>("[data-glass-preview]")
  if (!preview) return () => {}
  const dots = [...preview.querySelectorAll<HTMLButtonElement>("[data-gp-dot]")]
  const slidesEls = [...preview.querySelectorAll<HTMLElement>(".gp-slide")]
  let index = 0
  let timer = 0
  let paused = false
  const show = (next: number) => {
    index = (next + slidesEls.length) % slidesEls.length
    preview.style.setProperty("--slide", String(index))
    dots.forEach((dot, i) => dot.setAttribute("aria-selected", String(i === index)))
    slidesEls.forEach((slide, i) => {
      if (i === index) slide.removeAttribute("aria-hidden")
      else slide.setAttribute("aria-hidden", "true")
    })
    paused = false
    schedule()
  }
  const schedule = () => {
    clearInterval(timer)
    if (motionOff() || paused) return
    timer = window.setInterval(() => {
      if (document.hidden || preview.matches(":hover") || preview.contains(document.activeElement)) return
      show(index + 1)
    }, 5200)
  }
  for (const dot of dots) dot.addEventListener("click", () => show(Number(dot.dataset.gpDot)))
  preview.addEventListener("pointerenter", () => { paused = true; clearInterval(timer) })
  preview.addEventListener("pointerleave", () => { paused = false; schedule() })
  preview.addEventListener("focusin", () => { paused = true; clearInterval(timer) })
  preview.addEventListener("focusout", () => { paused = false; schedule() })
  preview.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") { event.preventDefault(); show(index - 1) }
    else if (event.key === "ArrowRight") { event.preventDefault(); show(index + 1) }
  })
  const onMotion = () => schedule()
  document.addEventListener("preferences", onMotion)
  schedule()
  return () => {
    clearInterval(timer)
    document.removeEventListener("preferences", onMotion)
  }
}

function bindNavigation(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(".settings-list [data-settings-section]")]
  const pages = [...root.querySelectorAll<HTMLElement>(".settings-page > section[data-settings-section]")]
  const win = root.closest(".window")
  const title = win?.querySelector<HTMLElement>(".titlebar h2")
  const scroller = root.querySelector<HTMLElement>(".settings-scroll")
  const back = win?.querySelector<HTMLButtonElement>('[data-history="back"]')
  const forward = win?.querySelector<HTMLButtonElement>('[data-history="forward"]')
  let current = pages[0]?.dataset.settingsSection || "appearance"
  const stack = [current]
  let cursor = 0
  const syncHistory = () => {
    if (back) back.disabled = cursor <= 0
    if (forward) forward.disabled = cursor >= stack.length - 1
  }
  const mark = (id: string) => {
    current = id
    for (const button of buttons) {
      if (button.dataset.settingsSection === id) button.setAttribute("aria-current", "true")
      else button.removeAttribute("aria-current")
    }
    for (const page of pages) page.hidden = page.dataset.settingsSection !== id
    if (title) title.textContent = sectionName(id)
    if (scroller) scroller.scrollTop = 0
    syncHistory()
  }
  const go = (id: string, push: boolean) => {
    if (!pages.some(page => page.dataset.settingsSection === id)) return
    if (push && id !== current) {
      stack.splice(cursor + 1)
      stack.push(id)
      cursor = stack.length - 1
    }
    mark(id)
  }
  for (const button of buttons) button.addEventListener("click", () => go(button.dataset.settingsSection || "", true))
  root.addEventListener("click", event => {
    const jump = (event.target as Element).closest<HTMLElement>("[data-jump-section]")
    if (jump) go(jump.dataset.jumpSection || "", true)
  })
  back?.addEventListener("click", () => { if (cursor > 0) { cursor--; mark(stack[cursor]!) } })
  forward?.addEventListener("click", () => { if (cursor < stack.length - 1) { cursor++; mark(stack[cursor]!) } })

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
  mark(current)
}

function settingsToolbar(el: HTMLElement) {
  const bar = el.closest(".window")?.querySelector<HTMLElement>(".titlebar")
  if (!bar) return
  bar.classList.add("settings-bar")
  const h2 = bar.querySelector<HTMLElement>("h2")
  const nav = document.createElement("div")
  nav.className = "toolbar-nav"
  nav.innerHTML = `<button type="button" data-history="back" aria-label="返回" title="返回" disabled>${icon("back", 15)}</button>
    <span class="toolbar-sep" aria-hidden="true"></span>
    <button type="button" data-history="forward" aria-label="前进" title="前进" disabled>${icon("next", 15)}</button>`
  bar.insertBefore(nav, h2 ?? null)
}

export const settingsApp: App = ({ el, notify }) => {
  el.innerHTML = `<div class="settings-shell">
    <aside class="settings-nav" aria-label="设置分类">
      <label class="settings-search">${icon("search", 14)}<input type="search" placeholder="搜索" aria-label="搜索设置" data-settings-search></label>
      <button class="settings-account" data-open="github" title="查看 GitHub 资料">${avatar()}<span><b>白玖玄</b><small>本机账户 · GitHub @ntars</small></span></button>
      <nav class="settings-list">
        ${sections.map(([id, label, glyph], index) =>
          `<button data-settings-section="${id}"${index === 0 ? ' aria-current="true"' : ""}><span class="nav-icon nav-${id}">${icon(glyph, 15)}</span><span>${label}</span></button>`).join("")}
        <p class="settings-empty" data-settings-empty hidden>没有匹配的设置</p>
      </nav>
    </aside>
    <div class="settings-scroll">
      <div class="settings-page">
        <section data-settings-section="appearance" aria-labelledby="settings-appearance">
          <h3 id="settings-appearance" class="sr-only">外观</h3>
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
            <label class="setting-row form-row">
              <span class="row-label">文本高亮标记颜色</span>
              <span class="setting-select-wrap"><i class="accent-dot" aria-hidden="true"></i>
                <select class="setting-select marker-select" data-pref="marker" aria-label="文本高亮标记颜色">${options(markerNames)}</select></span>
            </label>
            <div class="setting-row form-row">
              <span class="row-label">图标与小组件样式</span>
              ${iconStyleChoices()}
            </div>
          </div>
          <h3>窗口</h3>
          <div class="setting-group">
            ${selectRow("边栏图标大小", "sidebarIcons", sidebarNames)}
            ${toggleRow("wallTint")}
            ${selectRow("显示滚动条", "scrollbars", scrollbarNames)}
          </div>
          <h3>墙纸</h3>
          <div class="setting-group">
            <button class="setting-row wall-jump" data-jump-section="wallpaper" aria-label="打开墙纸设置">
              <span class="wall-jump-thumb wall-${prefs.wall}" data-wall-preview="jump" aria-hidden="true"></span>
              <span class="wall-jump-copy"><b data-wall-current>${wallpapers[prefs.wall]}</b><small data-wall-desc>${wallDescriptions[prefs.wall]}</small></span>
              ${icon("right", 16)}
            </button>
          </div>
        </section>
        <section data-settings-section="wallpaper" aria-labelledby="settings-wallpaper">
          <h3 id="settings-wallpaper" class="sr-only">墙纸</h3>
          ${wallpaperPane()}
        </section>
        <section data-settings-section="desktop" aria-labelledby="settings-desktop">
          <h3 id="settings-desktop">程序坞</h3>
          <div class="setting-group">
            <div class="dock-sliders">
              <label class="dock-slider">
                <span class="dock-slider-head"><span>大小</span></span>
                <input type="range" min="0" max="1" step="0.0001" data-dock-size aria-label="程序坞大小">
                <span class="dock-scale-labels" aria-hidden="true"><small>小</small><small>大</small></span>
              </label>
              <label class="dock-slider">
                <span class="dock-slider-head"><span>放大</span></span>
                <input type="range" min="0" max="1" step="0.0001" data-dock-magnify aria-label="程序坞放大大小">
                <span class="dock-scale-labels" aria-hidden="true"><small>关闭</small><small>大</small></span>
              </label>
            </div>
            ${selectRow("置于屏幕上的程序坞位置", "dockPosition", positionNames)}
            ${selectRow("最小化窗口动画", "minimize", minimizeNames)}
          </div>
          <div class="setting-group">
            ${toggleRow("dockAutoHide")}
            ${toggleRow("bounce")}
            ${toggleRow("indicators")}
          </div>
          <h3>桌面与小组件</h3>
          <div class="setting-group">
            ${toggleRow("projectIcons")}
            ${toggleRow("widgets")}
            ${toggleRow("shortcuts")}
            ${toggleRow("clock")}
            ${toggleRow("hour12")}
          </div>
          <div class="setting-group">
            <div class="setting-row form-row">
              <span class="row-label">观景模式</span>
              <button class="btn" data-action="scenery">${icon("expand", 14)} 进入观景模式</button>
            </div>
          </div>
        </section>
        <section data-settings-section="menubar" aria-labelledby="settings-menubar">
          <h3 id="settings-menubar" class="sr-only">菜单栏</h3>
          <div class="setting-group">
            ${toggleRow("barBackground")}
            ${toggleRow("autoHideBar")}
          </div>
          <h3>菜单栏选项</h3>
          <div class="setting-group menu-options">
            ${(Object.keys(menuToggles) as MenuToggle[]).map(menuToggleRow).join("")}
          </div>
          <p class="settings-note">这些选项对应桌面顶部状态区中的应用图标，修改后立即生效。</p>
        </section>
        <section data-settings-section="access" aria-labelledby="settings-access">
          <h3 id="settings-access" class="sr-only">辅助功能</h3>
          <div class="setting-group">
            ${toggleRow("reduce")}
            ${toggleRow("solid")}
            ${toggleRow("contrast")}
          </div>
          <footer><small>偏好和收藏只存于本浏览器。恢复默认设置会保留收藏。</small><button class="btn" data-reset-settings>恢复默认设置</button></footer>
        </section>
      </div>
    </div>
  </div>`
  settingsToolbar(el)
  bindSettings(el)
  bindNavigation(el)
  const stopPreview = bindGlassPreview(el)
  qs("[data-reset-settings]", el).onclick = () => {
    resetPrefs()
    notify("已恢复默认显示，收藏已保留")
  }
  return {
    onPrefs: () => syncSettings(el),
    dispose: () => stopPreview()
  }
}

export const wallpaperApp: App = ({ el }) => {
  el.innerHTML = `<div class="settings-page scenery-page">
    ${wallpaperPane()}
    <footer>
      <small data-scene-note></small>
      <button class="text-btn" data-open="system">数据来源 ${icon("right", 14)}</button>
    </footer>
  </div>`
  bindSettings(el)
  const surface = qs(".wallpaper")
  function describe() {
    const note = qs("[data-scene-note]", el)
    const painted = dynamicWalls.includes(prefs.wall) || prefs.wall === "bridge"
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

function connectButton(key: "wifi" | "bluetooth" | "airdrop", label: Glyph, name: string) {
  const state = key === "wifi" ? (networkOnline() ? "已连接" : prefs.wifi ? "无互联网连接" : "已关闭") : prefs[key] ? "已开启" : "已关闭"
  return `<button class="cc-connect-btn" data-connect="${key}" aria-pressed="${prefs[key]}" aria-label="${name}，${state}">
    <span class="cc-circle">${icon(label, 17)}</span><b>${name}</b><small hidden>${state}</small>
  </button>`
}

// Control Center: Liquid Glass modules arranged like the macOS 27 sheet, with
// the site's own controls (wallpaper, Liquid Glass tint, observation mode)
// rendered as native modules instead of attachments.
export function controlCenter() {
  const online = networkOnline()
  return `<div class="cc-sheet">
    <div class="cc-grid">
      <section class="cc-module cc-connect" aria-label="连接">
        ${connectButton("wifi", "wifi", "Wi‑Fi")}
        ${connectButton("bluetooth", "bluetooth", "蓝牙")}
        ${connectButton("airdrop", "airdrop", "隔空投送")}
      </section>
      <button class="cc-module cc-focus" data-action="scenery" aria-label="专注模式，进入观景模式">
        <span class="cc-glyph">${icon("moon", 18)}</span>
        <span class="cc-copy"><b>专注模式</b><small>观景模式</small></span>
      </button>
      <button class="cc-module cc-wall-shortcut" data-open="wallpapers" aria-label="打开墙纸窗口">
        <span class="cc-glyph">${icon("picture", 18)}</span>
        <span class="cc-copy"><b>墙纸</b><small data-wall-current>${wallpapers[prefs.wall]}</small></span>
      </button>
      <div class="cc-module cc-appearance">
        <span class="cc-label">外观</span>
        ${themeChoices()}
      </div>
      <section class="cc-module cc-bright" aria-label="显示器亮度">
        <label class="cc-slider">
          <span class="cc-slider-head">${icon("sun", 15)}<b>显示器</b><output data-brightness-output>${prefs.brightness}%</output></span>
          <input type="range" min="20" max="100" step="1" value="${prefs.brightness}" data-brightness aria-label="显示器亮度">
        </label>
      </section>
      <section class="cc-module cc-glass" aria-label="Liquid Glass">
        ${glassControl(true)}
      </section>
      <section class="cc-module cc-wall" aria-label="墙纸">
        <header><span class="cc-label">墙纸</span><small data-wall-current>${wallpapers[prefs.wall]}</small><button class="text-btn" data-open="wallpapers">全部 ${icon("right", 12)}</button></header>
        ${wallpaperChoices(true)}
      </section>
    </div>
    <footer class="cc-foot">
      <span class="cc-net-state" data-cc-network>${online ? "浏览器在线" : "当前离线"}</span>
      <button class="cc-settings-link" data-open="settings">${icon("sliders", 14)} 系统设置</button>
    </footer>
  </div>`
}
