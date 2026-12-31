import { lunarText } from "./apps/date.ts"
import { glassControl, shadeControl, themeChoices, wallpaperChoices } from "./apps/settings.ts"
import { appIcon, icon } from "./icons.ts"
import { appNames, type AppId } from "./shell.ts"
import { dateLabel, timeLabel } from "./ui.ts"
import { prefs } from "./preferences.ts"
import type { Workspace } from "./windows.ts"

export const apps = Object.keys(appNames) as AppId[]
const cmd = /mac|iphone|ipad/i.test(navigator.platform) ? "⌘ K" : "Ctrl K"
const divider = "<hr>"
// Golden Gate menus favor readable text over decoration: only state
// indicators keep a leading glyph.
const item = (attrs: string, label: string, hint = "", checked?: boolean) =>
  `<button ${attrs}>${checked === undefined ? "" : `<span class="menu-mark" aria-hidden="true">${checked ? icon("check",14) : ""}</span>`}<span class="menu-label">${label}</span>${hint ? `<kbd>${hint}</kbd>` : ""}</button>`
const action = (key: string, text: string, hint = "", checked?: boolean) =>
  item(`data-action="${key}"`, text, hint, checked)
const open = (id: AppId) => item(`data-open="${id}"`, appNames[id])
const tour = item("data-tour", "作品漫游")
const launcher = item('data-open="launcher"', "启动台")
const scenery = action("scenery", "观景模式")
const search = action("search", "搜索", cmd)
const visibility = (key: "clock" | "widgets" | "shortcuts" | "barBackground", label: string) =>
  action(key, label, "", prefs[key])

function stackAction() {
  return action("projectIcons", prefs.projectIcons ? "收起项目图标" : "展开项目图标", "", prefs.projectIcons)
}

function windows(space: Workspace) {
  const top = space.top
  const items = space.list.slice().reverse().map(win =>
    item(`data-resume data-open="${win.id}"`, appNames[win.id] + (win.minimized ? "（已最小化）" : ""), "", win.id === top?.id))
  const current = top ? action("minimize","最小化") + (space.mobile ? "" :
    action("maximize",top.placement === "max" ? "还原窗口" : "最大化") +
    action("left","靠左排列") + action("right","靠右排列")) +
    action("close","关闭窗口","Esc") + action("desktop","显示桌面") + divider : ""
  return current + items.join("") + (items.length ? divider : '<p class="menu-note">尚未打开窗口</p>') + launcher
}
export function menu(id: string, space: Workspace) {
  switch (id) {
    case "brand": return open("system")+divider+tour+scenery+divider+open("settings")
    case "file": return open("projects")+open("github")+open("about")+open("mail")+divider+
      (space.top ? action("close","关闭窗口","Esc")+divider : "")+action("desktop","显示桌面")
    case "edit": return search+divider+action("copyLink","复制页面链接")+action("copyEmail","复制联系邮箱")
    case "context": return stackAction() + divider + launcher + search + tour + divider + scenery + open("wallpapers") + open("settings")
    case "view": return stackAction()+divider+visibility("widgets","小组件")+visibility("shortcuts","桌面快捷方式")+visibility("clock","桌面时钟")+visibility("barBackground","显示菜单栏背景")+
      divider+scenery+open("wallpapers")+open("settings")
    case "go": return apps.slice(0,6).map(open).join("")+divider+open("wallpapers")+open("settings")
    case "windows": return windows(space)
    case "help": return action("guide","使用指南")+open("mail")+divider+open("system")
    case "network": return networkStatus()
    case "today": return today()
    case "control": return `<header class="cc-head"><h2>控制中心</h2><button class="text-btn" data-open="settings">系统设置 ${icon("right",14)}</button></header>
      <div class="cc-grid">
        <div class="cc-modules">
          <div class="cc-tile cc-network" role="status" aria-label="${navigator.onLine ? "无线网络已连接" : "当前离线"}">
            <span class="cc-net-icon">${icon(navigator.onLine ? "wifi" : "offline",17)}</span>
            <span class="cc-net-copy"><b>${navigator.onLine ? "无线网络" : "离线"}</b><small>${navigator.onLine ? "已连接" : "无连接"}</small></span>
          </div>
          <button class="cc-tile cc-scenery" data-action="scenery"><span class="cc-scenery-icon">${icon("expand",16)}</span><span class="cc-net-copy"><b>观景模式</b><small>切换光照</small></span></button>
        </div>
        <div class="cc-tile cc-appearance">${themeChoices()}</div>
        <div class="cc-tile cc-glass">${glassControl()}</div>
        <div class="cc-tile cc-bright">${shadeControl()}</div>
        <div class="cc-tile cc-wall"><span class="cc-caption">墙纸</span>${wallpaperChoices(true)}</div>
      </div>`
    default: return ""
  }
}
export function networkStatus() {
  return `<h2>${icon(navigator.onLine ? "wifi" : "offline",20)}${navigator.onLine ? "浏览器显示在线" : "浏览器显示离线"}</h2>
    <p>项目介绍与 GitHub 资料已保存在页面内，离线也能浏览。外部站点需要网络。</p>
    <button class="text-btn" data-open="github">查看 GitHub 资料 ${icon("right",14)}</button>`
}
export function today() {
  const d = new Date()
  return `<time data-time>${timeLabel(d,prefs.hour12)}</time>
    <p>${d.getFullYear()}年<span data-date>${dateLabel(d)}</span></p>
    <small>${lunarText(d)}</small><button class="btn" data-open="calendar" data-section="">${icon("calendar",16)} 打开日历</button>`
}
const exit = (label: string) => `<button class="modal-close" data-action="dismiss" aria-label="关闭${label}">${icon("close",18)}</button>`
export function launcherPage(space: Workspace) {
  return `<header><h2>启动台</h2>${exit("启动台")}</header>
    <button class="launcher-search" data-action="search">${icon("search",16)} 搜索应用和项目 <kbd>${cmd}</kbd></button>
    <div class="app-tray">${apps.map(id =>
      `<button data-open="${id}">${appIcon(id)} <span>${appNames[id]}</span>${space.list.some(w => w.id === id) ? '<i title="正在运行"></i>' : ""}</button>`).join("")}</div>
    <footer>${tour}${scenery}</footer>`
}
export function searchPage() {
  return `<header class="global-search">${icon("search",23)}
    <input placeholder="搜索应用、作品和仓库" aria-label="搜索应用、作品和仓库" role="combobox" aria-expanded="true"
      aria-autocomplete="list" aria-controls="suggestions" maxlength="96" autocomplete="off" autofocus>
    ${exit("搜索")}</header>
    <div id="suggestions" role="listbox" aria-label="搜索结果"></div>
    <footer><span aria-live="polite"></span><span>↑ ↓ 选择　Enter 打开　Esc 退出</span></footer>`
}
export function guidePage() {
  return `<header><h2>桌面指南</h2>${exit("使用指南")}</header>
    <dl>
      <div><dt>查找应用和项目</dt><dd><kbd>${cmd}</kbd> 或点顶部放大镜</dd></div>
      <div><dt>收起当前界面</dt><dd><kbd>Esc</kbd> 或点关闭按钮</dd></div>
      <div><dt>桌面项目图标</dt><dd>点程序坞上方的「展开项目」<br>方向键选择，按 Esc 收起</dd></div>
      <div><dt>作品漫游</dt><dd>左右方向键或滑动翻页</dd></div>
      <div><dt>排列窗口</dt><dd>拖动标题栏至桌面边缘<br>双击标题栏最大化，小屏设备始终全屏显示</dd></div>
      <div><dt>切换窗口</dt><dd>通过程序坞或菜单栏「窗口」菜单<br>切换、最小化与排列窗口</dd></div>
      <div><dt>观景模式</dt><dd>双击空白处或从控制中心进入<br>左右键切换光照，轻点退出</dd></div>
    </dl>
    <footer>${launcher}${tour}</footer>`
}
