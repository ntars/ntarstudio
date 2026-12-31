import { appIcon, blueFolder, icon, iconDefs, wordmark, paper, projectIcon } from "./icons.ts"
import { catalog, featured, projectLabel, projects, snapshot, stars } from "./content/projects.ts"
import { avatar, dateLabel, timeLabel, weekdays } from "./ui.ts"

export const appNames = {
  projects: "项目集", github: "GitHub", about: "关于我", mail: "联系我",
  calendar: "日历", terminal: "终端", settings: "系统设置", wallpapers: "墙纸",
  system: "关于 Taycho OS"
}
export type AppId = keyof typeof appNames
export const dockApps = ["launcher", "projects", "github", "about", "mail", "calendar", "terminal", "wallpapers", "settings"] as const
export function isApp(id: string): id is AppId { return Object.hasOwn(appNames, id) }
export function dock() {
  return `<nav class="dock" aria-label="程序坞">${dockApps.map(id => {
    const name = id === "launcher" ? "启动台" : appNames[id]
    return `<button data-dock="${id}" data-open="${id}" aria-label="${name}">
      <span class="tooltip" aria-hidden="true">${name}</span>${appIcon(id)}<i></i>
    </button>`
  }).join("")}</nav>`
}
function menubar() {
  return `<header class="menubar">
    <nav aria-label="桌面菜单">
      <button class="brand" data-panel="brand" aria-label="Taycho OS 菜单">${wordmark()}<span class="sr-only" data-context-name>桌面</span></button>
      <button class="bar-menu" data-panel="file">文件</button>
      <button class="bar-menu" data-panel="edit">编辑</button>
      <button class="bar-menu" data-panel="view">查看</button>
      <button class="bar-menu" data-panel="go">前往</button>
      <button class="bar-menu" data-panel="windows">窗口</button>
      <button class="bar-menu" data-panel="help">帮助</button>
    </nav>
    <button data-tour class="bar-tour">${icon("book",15)} 作品漫游 ${icon("next",14)}</button>
    <nav class="status" aria-label="状态与快捷操作">
      <button data-panel="network" data-status="network" title="网络状态" aria-label="网络状态">${icon(navigator.onLine ? "wifi" : "offline", 18)}</button>
      <button data-panel="search" data-status="search" title="搜索（Ctrl / ⌘ K）" aria-label="搜索">${icon("search", 18)}</button>
      <button data-panel="control" data-status="control" title="控制中心" aria-label="控制中心"><span class="toggle-glyph" aria-hidden="true"><i></i><i></i></span></button>
      <span class="menubar-battery" data-battery data-status="battery" role="img" aria-label="电池"><span class="battery-shell" aria-hidden="true"><i></i></span></span>
      <button data-panel="today" data-status="clock" aria-label="日期与时间" class="status-time"><span data-date></span><time data-time></time></button>
    </nav>
  </header>`
}
function widgets() {
  return `<section class="widgets" aria-label="桌面小组件">
    <button data-open="github" aria-label="白玖玄的 GitHub 主页" class="widget profile-widget">
      <span class="widget-identity">${avatar()}<span><b>白玖玄</b><span>@ntars</span></span><span class="widget-github">GitHub ${icon("upRight",13)}</span></span>
      <span class="bio">独立开发者 · 星玖工作室创始人</span>
      <span class="counters">
        <span><b>${projects.length}</b>公开仓库</span>
        <span><b>${stars}</b>获得星标</span>
        <span><b>${snapshot.profile.followers}</b>关注者</span>
      </span>
    </button>
    <section class="widget featured-widget" aria-label="精选项目">
      <header><h2>精选项目</h2><button class="compact-tour" data-tour>作品漫游 ${icon("next", 15)}</button><button class="all-projects" data-open="projects">全部 ${icon("right", 12)}</button></header>
      ${featured.map(p => `<button class="featured-item" data-project="${p.name}">
        ${projectIcon(p)}<span><b>${projectLabel(p)}</b><small>${p.subject}</small></span>${icon("right", 15)}
      </button>`).join("")}
    </section>
  </section>`
}
function shortcuts() {
  return `<nav class="shortcuts" aria-label="桌面快捷方式">
    <button data-open="projects">${blueFolder()}<span>全部项目</span></button>
    <button data-open="github">${appIcon("github")}<span>GitHub</span></button>
    <button data-open="about">${paper()}<span>关于我.md</span></button>
    <button data-open="mail">${appIcon("mail")}<span>联系我</span></button>
    ${(["about", "calendar", "terminal", "wallpapers"] as const).map(id =>
      `<button class="compact-only" data-open="${id}">${appIcon(id)}<span>${appNames[id]}</span></button>`
    ).join("")}
  </nav>`
}
function projectStack() {
  return `<div class="project-stack">
    <button class="stack-toggle" data-action="projectIcons" aria-expanded="false" aria-controls="desktop-projects">
      <span class="stack-cover" aria-hidden="true">${featured.map(projectIcon).join("")}</span>
      <span class="stack-label">展开项目</span>${icon("down",14)}
    </button>
    <nav id="desktop-projects" aria-label="桌面项目" hidden>
      ${catalog.map(item => {
        const name = projectLabel(item) + " · " + item.subject
        const label = item.shortTitle ?? item.title
        return `<button data-project="${item.name}" aria-label="${name}" title="${name}">
          ${projectIcon(item)}<span class="project-caption">${label}</span>
        </button>`
      }).join("")}
    </nav>
  </div>`
}
export function desktop() {
  return `<div class="wallpaper" aria-hidden="true"><canvas></canvas></div>
    ${menubar()}
    <main id="desktop" tabindex="-1">
      <h1 class="sr-only">白玖玄的个人桌面 · Taycho OS</h1>
      <button class="desktop-clock" data-open="calendar" aria-label="打开日历"><span data-date></span><time data-time></time></button>
      ${widgets()}${shortcuts()}${projectStack()}
    </main>
    <div id="windows"></div>
    ${dock()}
    <div id="panels"></div>
    <div class="screen-dim" aria-hidden="true"></div>
    <div id="toast" role="status" aria-live="polite"></div>
    ${iconDefs()}`
}
export function updateTime(d = new Date(), hour12 = false) {
  const show = (selector: string, text: string) => document.querySelectorAll<HTMLElement>(selector).forEach(el => {
    if (el.textContent !== text) el.textContent = text
  })
  const suffix = hour12 ? (d.getHours() < 12 ? " 上午" : " 下午") : ""
  show("[data-time]", timeLabel(d, hour12))
  show("[data-date]", dateLabel(d) + suffix)
  // The menu bar uses the compact weekday, like "12月17日 周四 19:08" on macOS 27.
  show(".menubar [data-date]", `${d.getMonth() + 1}月${d.getDate()}日 周${weekdays[d.getDay()]}${suffix}`)
  show("[data-day]", String(d.getDate()))
  show("[data-weekday]", "周" + weekdays[d.getDay()])
}

type BatteryLike = EventTarget & { level: number; charging: boolean }
// Golden Gate draws a rounded battery that fills edge to edge; the optional
// percentage lives in the accessible label and tooltip.
export function observeBattery() {
  const el = document.querySelector<HTMLElement>("[data-battery]")
  if (!el) return
  const show = (level:number, charging:boolean) => {
    const percent = Math.max(0, Math.min(100, Math.round(level*100)))
    el.style.setProperty("--charge", (percent || 4) + "%")
    el.classList.toggle("charging", charging)
    const label = (charging ? "电池充电中 " : "电池 ") + percent + "%"
    el.setAttribute("aria-label", label)
    el.title = label
  }
  show(1, false)
  const getBattery = (navigator as Navigator & { getBattery?: () => Promise<BatteryLike> }).getBattery
  if (typeof getBattery !== "function") return
  getBattery.call(navigator).then(battery => {
    const sync = () => show(battery.level, battery.charging)
    sync()
    battery.addEventListener("levelchange", sync)
    battery.addEventListener("chargingchange", sync)
  }).catch(() => { /* Keep the decorative full battery when the API is unavailable. */ })
}
