import { updateTime } from "./shell.ts"
import { changeWallpaper, wallpapers, type Wallpaper } from "./wallpaper.ts"
import { projectNamed } from "./content/projects.ts"

type Theme = "light" | "dark" | "system"
export const accents = ["multicolor", "blue", "purple", "pink", "red", "orange", "yellow", "green", "graphite"] as const
export type Accent = typeof accents[number]
export type Preferences = {
  theme: Theme
  accent: Accent
  wall: Wallpaper
  shade: number
  glass: number
  widgets: boolean
  shortcuts: boolean
  projectIcons: boolean
  clock: boolean
  barBackground: boolean
  hour12: boolean
  reduce: boolean
  solid: boolean
  contrast: boolean
  view: "list" | "grid"
  favorites: string[]
}
const defaults: Preferences = {
  theme: "system", accent: "multicolor", wall: "celosia", shade: 0, glass: 50, widgets: true, shortcuts: true, projectIcons: false,
  clock: false, barBackground: false, hour12: false, reduce: false, solid: false, contrast: false, view: "grid", favorites: []
}
const key = "ntars.taycho.desktop.v1"
const darkMode = matchMedia("(prefers-color-scheme: dark)")
const lowMotion = matchMedia("(prefers-reduced-motion: reduce)")
const lowTransparency = matchMedia("(prefers-reduced-transparency: reduce)")
const moreContrast = matchMedia("(prefers-contrast: more)")
const forcedColors = matchMedia("(forced-colors: active)")
const canBlur = CSS.supports("backdrop-filter", "blur(5px)") || CSS.supports("-webkit-backdrop-filter", "blur(5px)")
const clone = () => ({ ...defaults, favorites: [] as string[] })

function load() {
  const saved = clone()
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "{}") as Partial<Preferences>
    if (raw.theme === "light" || raw.theme === "dark" || raw.theme === "system") saved.theme = raw.theme
    if (raw.accent && accents.includes(raw.accent)) saved.accent = raw.accent
    if (raw.wall && Object.hasOwn(wallpapers, raw.wall)) saved.wall = raw.wall
    if (raw.view === "list") saved.view = raw.view
    if (typeof raw.shade === "number" && raw.shade >= 0 && raw.shade <= 60) saved.shade = raw.shade
    if (typeof raw.glass === "number" && raw.glass >= 0 && raw.glass <= 100) saved.glass = raw.glass
    for (const k of ["widgets", "shortcuts", "projectIcons", "clock", "barBackground", "hour12", "reduce", "solid", "contrast"] as const) {
      if (typeof raw[k] === "boolean") saved[k] = raw[k]
    }
    if (Array.isArray(raw.favorites)) saved.favorites = [...new Set(raw.favorites.filter(v => typeof v === "string" && projectNamed(v)?.name === v))]
  } catch { /* In some file: and private sessions storage is unavailable. */ }
  return saved
}
export const prefs: Preferences = load()
export const motionOff = () => lowMotion.matches || prefs.reduce
export const contrastOn = () => prefs.contrast || moreContrast.matches || forcedColors.matches
export const solidOn = () => prefs.solid || lowTransparency.matches || contrastOn() || !canBlur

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
export function applyPreferences() {
  const html = document.documentElement
  html.dataset.theme = effectiveTheme()
  html.dataset.motion = motionOff() ? "reduce" : "full"
  html.dataset.material = solidOn() ? "solid" : "glass"
  html.dataset.contrast = contrastOn() ? "more" : "normal"
  html.dataset.accent = prefs.accent
  html.dataset.bar = prefs.barBackground ? "show" : "clear"
  html.dataset.glass = prefs.glass <= 34 ? "clear" : prefs.glass >= 66 ? "opaque" : "balanced"
  html.style.setProperty("--shade", String(prefs.shade / 100))
  html.style.setProperty("--glass-level", String(prefs.glass / 100))
  if (html.dataset.wall !== prefs.wall) changeWallpaper(prefs.wall)
  for (const [cls, show] of [["widgets", prefs.widgets], ["desktop-clock", prefs.clock], ["shortcuts", prefs.shortcuts]] as const) {
    const el = document.querySelector<HTMLElement>("." + cls)
    if (el) el.hidden = !show
  }
  updateTime(new Date(), prefs.hour12)
}

export function savePrefs(change: Partial<Preferences>) {
  Object.assign(prefs, change)
  applyPreferences()
  let saved = true
  try { localStorage.setItem(key, JSON.stringify(prefs)) } catch { saved = false }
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
