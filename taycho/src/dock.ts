import { motionOff, prefs, solidOn } from "./preferences.ts"
import type { AppId } from "./shell.ts"
import { qs } from "./ui.ts"

const precise = matchMedia("(hover: hover) and (pointer: fine)")
const wide = matchMedia("(min-width: 761px) and (min-height: 760px)")

function effectivePosition() {
  return wide.matches ? prefs.dockPosition : "bottom"
}

export function bounceDock(id: AppId) {
  if (!prefs.bounce || motionOff() || typeof Element.prototype.animate !== "function") return
  const icon = document.querySelector<HTMLElement>(`.dock [data-dock="${id}"] .app-icon`)
  if (!icon || !icon.offsetWidth) return
  icon.animate([
    { transform: "translateY(0) scale(1)" },
    { transform: "translateY(-18px) scale(1.04)", offset: .28 },
    { transform: "translateY(0) scale(1)", offset: .54 },
    { transform: "translateY(-10px) scale(1.02)", offset: .74 },
    { transform: "translateY(0) scale(1)" }
  ], { duration: 640, easing: "ease-in-out" })
}

// Keep the hit areas in place while scaling artwork. The cosine has zero
// slope both under the pointer and where an icon falls out of range.
export function bindDock() {
  const dock = qs(".dock")
  const slots = Array.from(dock.querySelectorAll("button"))
  let px = 0, py = 0
  for (const bar of [dock, qs(".stack-toggle")]) {
    let next = 0
    const clear = () => {
      cancelAnimationFrame(next)
      next = 0
      if (!bar.hasAttribute("data-tracking")) return
      bar.removeAttribute("data-tracking")
      bar.style.removeProperty("--shine")
      if (bar === dock) {
        bar.style.removeProperty("--dock-grow")
        document.documentElement.classList.remove("dock-tracking")
        for (const item of slots) {
          for (const key of ["--zoom", "--spread", "--lift", "--clearance"]) item.style.removeProperty(key)
        }
      }
    }
    const draw = () => {
      next = 0
      const vertical = bar === dock && effectivePosition() !== "bottom"
      const bounds = bar.getBoundingClientRect()
      const offset = vertical ? py - bounds.top : px - bounds.left
      const items = bar === dock ? slots.filter(b => b.offsetWidth).map(button => {
        const width = button.offsetWidth
        const center = vertical ? button.offsetTop + button.offsetHeight / 2 : button.offsetLeft + width / 2
        return { button, width, distance: center - offset }
      }) : []
      bar.setAttribute("data-tracking","")
      if (bar === dock) document.documentElement.classList.add("dock-tracking")
      if (!solidOn()) bar.style.setProperty("--shine", Math.round(offset) + "px")
      let grow = 0
      for (const {button, width, distance} of items) {
        // Cosine falloff with zero slope under the pointer and at the edge.
        const t = Math.min(1, Math.abs(distance) / (width * 2.55))
        const weight = (1 + Math.cos(Math.PI * t)) / 2
        // The magnify slider runs from off to about 102pt at its default.
        const target = Math.max(width, 52 * (1 + prefs.dockMagnify * 1.25))
        const growth = Math.max(0, target - width) * weight
        const rise = growth * .14
        const shift = Math.sin(t * Math.PI) * Math.sign(distance) * width * .08
        const clearance = growth + rise
        grow = Math.max(grow, clearance)
        let dx = shift, dy = -rise
        if (vertical) {
          dx = shift + rise * (effectivePosition() === "left" ? 1 : -1)
          dy = 0
        }
        button.style.setProperty("--zoom", (1 + growth / width).toFixed(4))
        button.style.setProperty("--lift", dy.toFixed(2) + "px")
        button.style.setProperty("--spread", dx.toFixed(2) + "px")
        button.style.setProperty("--clearance", Math.ceil(clearance + 6) + "px")
      }
      // The plate stretches upward (or sideways) to hug the enlarged tiles
      // while its far edge stays anchored to the screen edge.
      if (bar === dock) bar.style.setProperty("--dock-grow", Math.ceil(grow) + "px")
    }
    bar.addEventListener("pointermove", event => {
      if (event.pointerType === "touch" || !precise.matches || motionOff()) return
      px = event.clientX
      py = event.clientY
      if (!next) next = requestAnimationFrame(draw)
    })
    bar.addEventListener("pointerleave",clear)
    bar.addEventListener("pointercancel",clear)
    bar.addEventListener("keydown",clear)
    document.addEventListener("preferences",clear)
    window.addEventListener("blur",clear)
    window.addEventListener("resize",clear)
    precise.addEventListener("change",clear)
  }

  // Auto-hide: the Dock stays off-screen until the pointer reaches its screen
  // edge, or a Dock control receives keyboard focus.
  const peek = (on: boolean) => dock.classList.toggle("peek", on)
  window.addEventListener("pointermove", event => {
    if (!prefs.dockAutoHide) { if (dock.classList.contains("peek")) peek(false); return }
    const pos = effectivePosition()
    const near = pos === "bottom" ? event.clientY >= innerHeight - 8
      : pos === "left" ? event.clientX <= 8 : event.clientX >= innerWidth - 8
    if (near) peek(true)
    else if (!dock.contains(event.target as Node) && !dock.matches(":hover") && !dock.matches(":focus-within")) peek(false)
  }, { passive: true })
  dock.addEventListener("pointerleave", () => {
    if (prefs.dockAutoHide && !dock.matches(":focus-within")) peek(false)
  })
  document.addEventListener("focusin", event => {
    if (prefs.dockAutoHide && dock.contains(event.target as Node)) peek(true)
  })
  document.addEventListener("preferences", () => { if (!prefs.dockAutoHide) peek(false) })
}
