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
      // Genie: the window stretches toward the Dock while its sides curve into
      // a funnel that narrows into the slot. Polygon clip-path interpolates
      // cleanly between frames and stays inspectable mid-flight.
      const dx0 = prior.rect.x + (prior.rect.width - base.width) / 2 - base.x
      const dy0 = prior.rect.y + (prior.rect.height - base.height) / 2 - base.y
      const sx0 = prior.rect.width / base.width, sy0 = prior.rect.height / base.height
      const dx1 = slot && slot.width ? slot.x + slot.width / 2 - (base.x + base.width / 2) : 0
      const dy1 = slot && slot.width ? slot.y + slot.height / 2 - (base.y + base.height / 2) : 34
      const pose = (t: number, sy = sy0 + (.06 - sy0) * t) =>
        `translate(${(dx0 + (dx1 - dx0) * t).toFixed(1)}px,${(dy0 + (dy1 - dy0) * t).toFixed(1)}px) scale(${(sx0 + (.18 - sx0) * t).toFixed(3)},${sy.toFixed(3)})`
      // Eight-point funnel: the top stays wide, the bottom pinches into the slot.
      const funnel = (top: number, bottom: number) => {
        const mid1 = top + (bottom - top) * .42
        const mid2 = top + (bottom - top) * .78
        const pct = (value: number) => (value * 100).toFixed(2) + "%"
        const points: [number, number][] = [
          [top, 0], [1 - top, 0], [1 - mid1, .36], [1 - mid2, .7],
          [1 - bottom, 1], [bottom, 1], [mid2, .7], [mid1, .36]
        ]
        return `polygon(${points.map(([x, y]) => pct(x) + " " + pct(y)).join(",")})`
      }
      this.play(win,[
        { transform: pose(0, sy0), clipPath: funnel(0, 0), opacity: prior.opacity, offset: 0 },
        { transform: pose(.05, sy0 + .07), clipPath: funnel(.015, .07), opacity: prior.opacity, offset: .16 },
        { transform: pose(.44), clipPath: funnel(.15, .34), opacity: .95, offset: .54 },
        { transform: pose(.82), clipPath: funnel(.31, .45), opacity: .58, offset: .82 },
        { transform: pose(1), clipPath: funnel(.45, .46), opacity: 0, offset: 1 }
      ],380,"cubic-bezier(.4,.03,.22,1)",complete)
    } else {
      this.play(win,[
        {transform:start,opacity:prior.opacity},
        {opacity:prior.opacity * .9,offset:.55},
        {transform:target,opacity:0}
      ],275,"cubic-bezier(.42,.02,.25,1)",complete)
    }
  }
}
