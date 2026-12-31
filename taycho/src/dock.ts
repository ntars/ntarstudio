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
    let hideTimer = 0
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
        // Cosine falloff with zero slope under the pointer and at the edge:
        // the hovered tile reaches ~102pt while two neighbours ease down.
        const t = Math.min(1, Math.abs(distance) / (width * 3.1))
        const weight = (1 + Math.cos(Math.PI * t)) / 2
        // The magnify slider maps to the macOS 27 maximum tile size (~102pt).
        const target = Math.max(width, 52 * (1 + prefs.dockMagnify * 1.25))
        const growth = Math.max(0, target - width) * weight
        const rise = growth * .14
        const clearance = growth + rise
        grow = Math.max(grow, clearance)
        let dx = Math.sin(t * Math.PI) * Math.sign(distance) * width * .08, dy = -rise
        if (vertical) {
          // Side Docks grow outward from the screen edge; tiles stay on their row.
          dx = rise * (effectivePosition() === "left" ? 1 : -1)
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
    bar.addEventListener("pointerleave",() => {
      clear()
      if (bar === dock) scheduleHide()
    })
    bar.addEventListener("pointercancel",clear)
    bar.addEventListener("keydown",clear)
    document.addEventListener("preferences",() => { clear(); if (!prefs.dockAutoHide) peek(false) })
    window.addEventListener("blur",clear)
    window.addEventListener("resize",() => { clear(); if (prefs.dockAutoHide) peek(false) })
    precise.addEventListener("change",clear)

    // Auto-hide: the Dock stays off-screen until the pointer reaches its screen
    // edge (or a Dock control receives keyboard focus). It keeps a short grace
    // window while the pointer travels into the revealed Dock, then slides away.
    const cancelHide = () => { if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0 } }
    const peek = (on: boolean) => { cancelHide(); dock.classList.toggle("peek", on) }
    // Only keyboard focus keeps the Dock revealed. Focus restored to a Dock
    // button after closing a window with the pointer must not pin it open.
    const keysInside = () => dock.matches(":has(:focus-visible)")
    const hideAfter = (ms = 150) => {
      cancelHide()
      hideTimer = window.setTimeout(() => {
        hideTimer = 0
        if (!dock.matches(":hover") && !keysInside()) peek(false)
      }, ms)
    }
    function scheduleHide() {
      if (bar !== dock || !prefs.dockAutoHide) return
      if (dock.matches(":hover") || keysInside()) return
      hideAfter()
    }
    if (bar === dock) {
      bar.addEventListener("pointerenter", () => { if (prefs.dockAutoHide) peek(true) })
      window.addEventListener("pointermove", event => {
        if (!prefs.dockAutoHide) { if (dock.classList.contains("peek")) peek(false); return }
        const pos = effectivePosition()
        const edge = pos === "bottom" ? event.clientY >= innerHeight - 9
          : pos === "left" ? event.clientX <= 9 : event.clientX >= innerWidth - 9
        if (edge) { peek(true); return }
        const r = dock.getBoundingClientRect()
        const span = pos === "bottom" ? r.height + 18 : r.width + 18
        const keep = dock.classList.contains("peek") && (
          pos === "bottom" ? event.clientY >= innerHeight - span
            : pos === "left" ? event.clientX <= span : event.clientX >= innerWidth - span)
        if (keep || dock.contains(event.target as Node) || dock.matches(":hover") || keysInside()) {
          cancelHide()
          return
        }
        if (dock.classList.contains("peek")) hideAfter()
      }, { passive: true })
      document.addEventListener("focusin", event => {
        const target = event.target
        if (prefs.dockAutoHide && target instanceof Element && dock.contains(target) && target.matches(":focus-visible")) peek(true)
      })
      document.addEventListener("focusout", event => {
        if (prefs.dockAutoHide && event.target instanceof Node && dock.contains(event.target)) hideAfter()
      })
      document.addEventListener("preferences", () => {
        if (!prefs.dockAutoHide) peek(false)
        else if (dock.classList.contains("peek")) hideAfter()
      })
    }
  }
}
