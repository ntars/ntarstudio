import { updateTime } from "./shell.ts"
import { changeWallpaper, refreshWallpaper, wallpapers, type Wallpaper } from "./wallpaper.ts"
import { projectNamed } from "./content/projects.ts"

type Theme = "light" | "dark" | "system"
export const accents = ["multicolor", "blue", "purple", "pink", "red", "orange", "yellow", "green", "graphite"] as const
export type Accent = typeof accents[number]
export const dockPositions = ["bottom", "left", "right"] as const
export type DockPosition = typeof dockPositions[number]
export const minimizeStyles = ["genie", "scale"] as const
export type MinimizeStyle = typeof minimizeStyles[number]
export const iconStyles = ["system", "light", "dark"] as const
export type IconStyle = typeof iconStyles[number]
export const wallFits = ["fill", "fit"] as const
export type WallFit = typeof wallFits[number]
export const markerColors = ["auto", "yellow", "green", "blue", "pink", "purple"] as const
export type MarkerColor = typeof markerColors[number]
export const sidebarIconSizes = ["small", "medium", "large"] as const
export type SidebarIconSize = typeof sidebarIconSizes[number]
export const scrollbarModes = ["auto", "scrolling", "always"] as const
export type ScrollbarMode = typeof scrollbarModes[number]

export type Preferences = {
  theme: Theme
  accent: Accent
  wall: Wallpaper
  shade: number
  /** Liquid Glass 色调值: 0 is the clearest glass, 100 the most tinted. */
  tint: number
  widgets: boolean
  shortcuts: boolean
  projectIcons: boolean
  clock: boolean
  barBackground: boolean
  autoHideBar: boolean
  menuNetwork: boolean
  menuSearch: boolean
  menuControl: boolean
  menuBattery: boolean
  menuClock: boolean
  hour12: boolean
  dockSize: number
  dockMagnify: number
  dockPosition: DockPosition
  minimize: MinimizeStyle
  dockAutoHide: boolean
  bounce: boolean
  indicators: boolean
  fit: WallFit
  iconStyle: IconStyle
  marker: MarkerColor
  sidebarIcons: SidebarIconSize
  wallTint: boolean
  scrollbars: ScrollbarMode
  /** Simulated display brightness, 20–100. */
  brightness: number
  wifi: boolean
  bluetooth: boolean
  airdrop: boolean
  reduce: boolean
  solid: boolean
  contrast: boolean
  view: "list" | "grid"
  favorites: string[]
}

export const dockDefaults = { size: 0.4286, magnify: 0.7679 } as const

const defaults: Preferences = {
  theme: "system", accent: "multicolor", wall: "celosia", shade: 0, tint: 0,
  widgets: true, shortcuts: true, projectIcons: false, clock: false, hour12: false,
  barBackground: false, autoHideBar: false,
  menuNetwork: true, menuSearch: true, menuControl: true, menuBattery: true, menuClock: true,
  dockSize: dockDefaults.size, dockMagnify: dockDefaults.magnify, dockPosition: "bottom",
  minimize: "genie", dockAutoHide: false, bounce: true, indicators: true,
  fit: "fill", iconStyle: "system", marker: "auto", sidebarIcons: "medium", wallTint: true,
  scrollbars: "scrolling", brightness: 100, wifi: true, bluetooth: true, airdrop: true,
  reduce: false, solid: false, contrast: false, view: "grid", favorites: []
}
const key = "ntars.taycho.desktop.v1"
const darkMode = matchMedia("(prefers-color-scheme: dark)")
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)")
const lowTransparency = matchMedia("(prefers-reduced-transparency: reduce)")
const moreContrast = matchMedia("(prefers-contrast: more)")
const forcedColors = matchMedia("(forced-colors: active)")
const canBlur = CSS.supports("backdrop-filter", "blur(5px)") || CSS.supports("-webkit-backdrop-filter", "blur(5px)")
const clone = (): Preferences => ({ ...defaults, favorites: [] })

const boolKeys = [
  "widgets", "shortcuts", "projectIcons", "clock", "barBackground", "autoHideBar",
  "menuNetwork", "menuSearch", "menuControl", "menuBattery", "menuClock",
  "hour12", "dockAutoHide", "bounce", "indicators", "wallTint",
  "wifi", "bluetooth", "airdrop", "reduce", "solid", "contrast"
] as const

function oneOf<T extends string>(value: unknown, list: readonly T[]): T | undefined {
  return typeof value === "string" && (list as readonly string[]).includes(value) ? value as T : undefined
}

function load() {
  const saved = clone()
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}") as Partial<Record<string, unknown>>
    if (raw.theme === "light" || raw.theme === "dark" || raw.theme === "system") saved.theme = raw.theme
    if (raw.accent && accents.includes(raw.accent as Accent)) saved.accent = raw.accent as Accent
    // “虹彩” was renamed to “红杉”; keep old saved preferences working.
    const wall = raw.wall === "iridescence" ? "redwood" : raw.wall
    if (typeof wall === "string" && Object.hasOwn(wallpapers, wall)) saved.wall = wall as Wallpaper
    if (raw.view === "list") saved.view = raw.view
    if (typeof raw.shade === "number" && raw.shade >= 0 && raw.shade <= 60) saved.shade = raw.shade
    if (typeof raw.tint === "number" && raw.tint >= 0 && raw.tint <= 100) saved.tint = raw.tint
    // Old builds stored the same 0–100 scale under `glass`; direction matches.
    else if (typeof raw.glass === "number" && raw.glass >= 0 && raw.glass <= 100) saved.tint = raw.glass
    if (typeof raw.dockSize === "number" && raw.dockSize >= 0 && raw.dockSize <= 1) saved.dockSize = raw.dockSize
    if (typeof raw.dockMagnify === "number" && raw.dockMagnify >= 0 && raw.dockMagnify <= 1) saved.dockMagnify = raw.dockMagnify
    if (typeof raw.brightness === "number" && raw.brightness >= 20 && raw.brightness <= 100) saved.brightness = raw.brightness
    saved.dockPosition = oneOf(raw.dockPosition, dockPositions) ?? saved.dockPosition
    saved.minimize = oneOf(raw.minimize, minimizeStyles) ?? saved.minimize
    saved.fit = oneOf(raw.fit, wallFits) ?? saved.fit
    saved.iconStyle = oneOf(raw.iconStyle, iconStyles) ?? saved.iconStyle
    saved.marker = oneOf(raw.marker, markerColors) ?? saved.marker
    saved.sidebarIcons = oneOf(raw.sidebarIcons, sidebarIconSizes) ?? saved.sidebarIcons
    saved.scrollbars = oneOf(raw.scrollbars, scrollbarModes) ?? saved.scrollbars
    for (const k of boolKeys) {
      if (typeof raw[k] === "boolean") saved[k] = raw[k] as boolean
    }
    if (Array.isArray(raw.favorites)) saved.favorites = [...new Set(raw.favorites.filter((v): v is string => typeof v === "string" && projectNamed(v)?.name === v))]
  } catch { /* In some file: and private sessions storage is unavailable. */ }
  return saved
}
export const prefs: Preferences = load()
export const motionOff = () => lowMotion.matches || prefs.reduce
export const contrastOn = () => prefs.contrast || moreContrast.matches || forcedColors.matches
export const solidOn = () => prefs.solid || lowTransparency.matches || contrastOn() || !canBlur
export const networkOnline = () => prefs.wifi && navigator.onLine

// Show the effective preference when the OS or the browser overrides a switch.
export function overrideReason(key: keyof Preferences) {
  if (key === "solid") {
    if (!canBlur) return "浏览器已关闭透明效果"
    if (contrastOn()) return "提高对比度时启用"
    if (lowTransparency.matches) return "系统已启用"
  }
  if (key === "contrast" && (moreContrast.matches || forcedColors.matches)) return "系统已启用"
  if (key === "reduce" && lowMotion.matches) return "系统已启用"
  return ""
}
export const effectiveTheme = () => prefs.theme === "system" ? (darkMode.matches ? "dark" : "light") : prefs.theme
export const effectiveIconStyle = () => prefs.iconStyle === "system" ? effectiveTheme() : prefs.iconStyle
/** 34–76pt at the default 0.4286, which maps to 52pt at 1600×900. */
export const dockIconSize = () => Math.round(34 + prefs.dockSize * 42)
export const dockScale = () => dockIconSize() / 52
export const dockMagnifySize = () => 52 * (1 + prefs.dockMagnify * 1.25)

const statusKeys: Record<string, keyof Preferences> = {
  network: "menuNetwork", search: "menuSearch", control: "menuControl", battery: "menuBattery", clock: "menuClock"
}

export function applyPreferences() {
  const html = document.documentElement
  html.dataset.theme = effectiveTheme()
  html.dataset.motion = motionOff() ? "reduce" : "full"
  html.dataset.material = solidOn() ? "solid" : "glass"
  html.dataset.contrast = contrastOn() ? "more" : "normal"
  html.dataset.accent = prefs.accent
  html.dataset.bar = prefs.barBackground ? "show" : "clear"
  html.dataset.barAutohide = prefs.autoHideBar ? "on" : "off"
  html.dataset.glass = prefs.tint <= 33 ? "clear" : prefs.tint >= 67 ? "opaque" : "balanced"
  html.dataset.iconStyle = effectiveIconStyle()
  html.dataset.marker = prefs.marker
  html.dataset.sidebarIcons = prefs.sidebarIcons
  html.dataset.windowTint = prefs.wallTint ? "on" : "off"
  html.dataset.scrollbars = prefs.scrollbars
  html.dataset.dockPos = prefs.dockPosition
  html.dataset.dockAutohide = prefs.dockAutoHide ? "on" : "off"
  html.dataset.indicators = prefs.indicators ? "on" : "off"
  html.style.setProperty("--shade", String(prefs.shade / 100))
  html.style.setProperty("--glass-level", String(prefs.tint / 100))
  html.style.setProperty("--dock-scale", String(dockScale()))
  html.style.setProperty("--screen-dim", String((100 - prefs.brightness) * .006))
  html.style.setProperty("--dock-magnify-growth", String(prefs.dockMagnify * 1.25))
  if (html.dataset.wall !== prefs.wall) changeWallpaper(prefs.wall)
  if (html.dataset.fit !== prefs.fit) {
    html.dataset.fit = prefs.fit
    refreshWallpaper()
  }
  for (const [cls, show] of [["widgets", prefs.widgets], ["desktop-clock", prefs.clock], ["shortcuts", prefs.shortcuts]] as const) {
    const el = document.querySelector<HTMLElement>("." + cls)
    if (el) el.hidden = !show
  }
  for (const el of document.querySelectorAll<HTMLElement>("[data-status]")) {
    const pref = statusKeys[el.dataset.status || ""]
    if (pref) el.hidden = !prefs[pref]
  }
  updateTime(new Date(), prefs.hour12)
}

export function savePrefs(change: Partial<Preferences>) {
  Object.assign(prefs, change)
  applyPreferences()
  let saved = true
  try { localStorage.setItem(key, JSON.stringify({ ...prefs, glass: prefs.tint })) } catch { saved = false }
  document.dispatchEvent(new CustomEvent("preferences", { detail: { change, saved } }))
}
export function resetPrefs() {
  savePrefs({ ...clone(), favorites: prefs.favorites })
}
export function observePreferences() {
  const syncSystem = () => {
    applyPreferences()
    document.dispatchEvent(new CustomEvent("preferences", { detail: { change: {}, saved: true } }))
  }
  for (const query of [darkMode, lowMotion, lowTransparency, moreContrast, forcedColors]) {
    query.addEventListener("change", syncSystem)
  }
  applyPreferences()
}
