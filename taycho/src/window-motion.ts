import type { AppId } from "./shell.ts"
import { motionOff, prefs } from "./preferences.ts"

type Target = { id: AppId; el: HTMLElement }
type Pose = { rect: DOMRect; opacity: number }
type Flight = { player: Animation; settle: () => void }
export type Launch = { origin: HTMLElement; rect?: DOMRect }

const rest = "translate(0px,0px) scale(1,1)"
const enabled = () => !motionOff() && !document.hidden && !!Element.prototype.animate

export function launchAt(origin: HTMLElement): Launch {
  const symbol = origin.querySelector(".project-icon,.app-icon,.blue-folder,.paper") ?? origin
  return { origin, rect: enabled() ? symbol.getBoundingClientRect() : undefined }
}

export function dockSlot(id: AppId) {
  const button = document.querySelector<HTMLElement>(`[data-dock="${id}"]`)
  if (button?.offsetWidth) return button
  return document.querySelector<HTMLElement>('[data-dock="launcher"]')
}

function projected(base: DOMRect, to: DOMRect, uniform = false) {
  const dx = to.x + (to.width - base.width) / 2 - base.x
  const dy = to.y + (to.height - base.height) / 2 - base.y
  const sx = to.width / base.width
  const sy = to.height / base.height
  const scale = Math.max(.052, Math.min(.6, Math.max(sx,sy)))
  return `translate(${dx}px,${dy}px) scale(${uniform ? scale : sx},${uniform ? scale : sy})`
}

// Logical state, focus and history change immediately. Use the live element
// for the visual tail so scroll state, selection and IDs are never duplicated.
export class WindowMotion {
  private flights = new Map<AppId,Flight>()

  stop(id: AppId) {
    const flight = this.flights.get(id)
    if (!flight) return
    this.flights.delete(id)
    flight.player.cancel()
    flight.settle()
  }
  stopAll() {
    for (const id of this.flights.keys()) this.stop(id)
  }
  take({id,el}: Target): Pose | undefined {
    const pose = enabled() && el.offsetWidth ? {
      rect: el.getBoundingClientRect(), opacity: Number(getComputedStyle(el).opacity)
    } : undefined
    this.stop(id)
    return pose
  }
  private play({id,el}: Target, frames: Keyframe[], duration: number, easing: string, settle = () => {}) {
    const player = el.animate(frames, {duration, easing, fill:"both"})
    this.flights.set(id,{ player, settle })
    const finish = () => {
      if (this.flights.get(id)?.player === player) this.stop(id)
    }
    void player.finished.then(finish,finish)
  }
  show(win: Target, start?: DOMRect, prior?: Pose, resize = false) {
    if (!enabled() || !win.el.offsetWidth || (resize && !prior)) return
    const dest = win.el.getBoundingClientRect()
    const from = prior ? projected(dest,prior.rect) : start?.width ? projected(dest,start,true)
      : "translate(0px,9px) scale(.975,.975)"
    this.play(win,[
      { transform:from, opacity:prior?.opacity ?? 0 },
      { opacity:1, offset:.56 },
      { transform:rest, opacity:1 }
    ],resize ? 235 : start || prior ? 340 : 185, "cubic-bezier(.2,.81,.23,1)")
  }
  dismiss(win: Target, prior: Pose | undefined, closing: boolean) {
    const {el,id} = win
    const complete = () => {
      delete el.dataset.departing
      if (closing) el.remove()
      else el.hidden = true
    }
    if (!enabled() || !prior || prior.opacity < .015) {
      complete()
      return
    }
    el.inert = true
    el.hidden = false
    el.dataset.departing = closing ? "close" : "minimize"
    const base = el.getBoundingClientRect()
    const slot = !closing && dockSlot(id)?.getBoundingClientRect()
    const target = slot && slot.width ? projected(base,slot,true) : "translate(0px,7px) scale(.964,.964)"
    const start = projected(base,prior.rect)
    const genie = !closing && prefs.minimize === "genie"
    if (closing) {
      this.play(win,[
        {transform:start, opacity:prior.opacity},
        {transform:start+" scale(.968)", opacity:0}
      ],135,"ease-out",complete)
    } else if (genie) {
      // Genie: squeeze the window into the Dock slot while its sides taper
      // into a funnel. Clip-path keeps the geometry testable mid-flight.
      const dx0 = prior.rect.x + (prior.rect.width - base.width) / 2 - base.x
      const dy0 = prior.rect.y + (prior.rect.height - base.height) / 2 - base.y
      const sx0 = prior.rect.width / base.width, sy0 = prior.rect.height / base.height
      const dx1 = slot && slot.width ? slot.x + slot.width / 2 - (base.x + base.width / 2) : 0
      const dy1 = slot && slot.width ? slot.y + slot.height / 2 - (base.y + base.height / 2) : 34
      const pose = (t: number) =>
        `translate(${(dx0 + (dx1 - dx0) * t).toFixed(1)}px,${(dy0 + (dy1 - dy0) * t).toFixed(1)}px) scale(${(sx0 + (.18 - sx0) * t).toFixed(3)},${(sy0 + (.06 - sy0) * t).toFixed(3)})`
      this.play(win,[
        { transform: pose(0), clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", opacity: prior.opacity, offset: 0 },
        { transform: pose(.08), clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", opacity: prior.opacity, offset: .18 },
        { transform: pose(.45), clipPath: "polygon(6% 12%, 94% 12%, 100% 100%, 0% 100%)", opacity: .94, offset: .52 },
        { transform: pose(.82), clipPath: "polygon(30% 58%, 70% 58%, 88% 100%, 12% 100%)", opacity: .58, offset: .84 },
        { transform: pose(1), clipPath: "polygon(44% 86%, 56% 86%, 62% 100%, 38% 100%)", opacity: 0, offset: 1 }
      ],360,"cubic-bezier(.42,.02,.25,1)",complete)
    } else {
      this.play(win,[
        {transform:start,opacity:prior.opacity},
        {opacity:prior.opacity * .9,offset:.55},
        {transform:target,opacity:0}
      ],275,"cubic-bezier(.42,.02,.25,1)",complete)
    }
  }
}
