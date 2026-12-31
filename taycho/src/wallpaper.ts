import { terrainRenderer } from "./scenery/render.ts"
import { softwareRenderer } from "./scenery/software.ts"
import { rasterRenderer } from "./scenery/raster.ts"
import { drawBridge, drawCelosia, drawMacintosh, drawRedwood, drawTahoe, type ArtTheme } from "./scenery/art.ts"
import { qs } from "./ui.ts"

// Names and grouping follow the macOS 27 wallpaper gallery on this Mac:
// four dynamic wallpapers, then the natural-landscape collection.
export const wallpapers = {
  celosia: "金门海峡",
  tahoe: "太浩湖",
  redwood: "红杉",
  macintosh: "Macintosh",
  bridge: "金门大桥",
  golden: "暖金湖山",
  dawn: "晨光湖山",
  snow: "晴雪湖山",
  night: "星夜湖山"
} as const
export type Wallpaper = keyof typeof wallpapers
export const dynamicWalls: readonly Wallpaper[] = ["celosia", "tahoe", "redwood", "macintosh"]
export const naturalWalls: readonly Wallpaper[] = ["bridge", "golden", "dawn", "snow", "night"]
export const wallGroups = [
  { title: "动态墙纸", keys: dynamicWalls },
  { title: "自然景观", keys: naturalWalls }
] as const
export const wallDescriptions: Record<Wallpaper, string> = {
  celosia: "暖砂与深靛的折叠曲面，随浅色与深色外观明暗交替。",
  tahoe: "太浩湖的湛蓝水色与浅色湖岸，随外观沉入夜色。",
  redwood: "红杉林的暖红树干与晨光，随外观沉入暮色。",
  macintosh: "初代 Macintosh 的像素图标与半调网点。",
  bridge: "金门大桥的落日、海雾与橙红桥塔。",
  golden: "大提顿山脉的暖金日光。",
  dawn: "大提顿山脉的晨雾与初光。",
  snow: "大提顿山脉的积雪与晴空。",
  night: "大提顿山脉的星空与夜影。"
}

const artists = { celosia: drawCelosia, tahoe: drawTahoe, redwood: drawRedwood, macintosh: drawMacintosh, bridge: drawBridge } as const
const painted = (mode: Wallpaper): mode is keyof typeof artists => mode in artists
// The four landscape modes share one elevation model and differ by grade.
export const sceneOf = (mode: Wallpaper): "dawn" | "snow" | "night" =>
  mode === "snow" ? "snow" : mode === "night" ? "night" : "dawn"

let wall: Wallpaper = "celosia"
let requestRepaint = () => {}
export function changeWallpaper(key: Wallpaper) {
  const root = document.documentElement
  root.dataset.wall = key
  wall = key
  themeColor.content = getComputedStyle(root).getPropertyValue("--browser-chrome").trim()
  requestRepaint()
}
export function refreshWallpaper() { requestRepaint() }

const themeColor = document.createElement("meta")
export function observeWallpaper() {
  themeColor.name = "theme-color"
  document.head.append(themeColor)
  const surface = qs(".wallpaper")
  const canvas = qs<HTMLCanvasElement>("canvas", surface)
  let gl: WebGL2RenderingContext | null = null
  let terrain: ReturnType<typeof terrainRenderer> | undefined
  let raster: ReturnType<typeof rasterRenderer> | undefined
  let software: ReturnType<typeof softwareRenderer> | undefined
  let alternative: HTMLCanvasElement | undefined
  let frame = 0
  let previous = ""
  let gpuEnabled = true
  const mood = (): ArtTheme => document.documentElement.dataset.theme === "dark" ? "dark" : "light"
  const fitMode = () => document.documentElement.dataset.fit === "fit"
  const paint = (ctx: CanvasRenderingContext2D) => {
    if (painted(wall)) artists[wall](ctx, mood())
    else throw new Error("未找到壁纸绘制器")
  }
  // In "适应屏幕" the wallpaper keeps a 16:10 frame and is centred; the rest
  // of the desktop shows the dark letterbox.
  function box(w: number, h: number) {
    if (!fitMode()) return { w, h }
    const ratio = 16 / 10
    return w / h > ratio ? { w: Math.max(1, Math.round(h * ratio)), h } : { w, h: Math.max(1, Math.round(w / ratio)) }
  }
  function fit(el: HTMLCanvasElement, w: number, h: number, scale: number) {
    const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale))
    if (el.width !== width || el.height !== height) { el.width = width; el.height = height }
    if (fitMode()) {
      el.style.width = w + "px"
      el.style.height = h + "px"
    } else {
      el.style.removeProperty("width")
      el.style.removeProperty("height")
    }
  }
  function mark(engine: string, rendered?: string) {
    surface.dataset.engine = engine
    if (rendered) surface.dataset.rendered = rendered
    else delete surface.dataset.rendered
  }
  function drawSoftware() {
    canvas.style.opacity = "0"
    if (!alternative) {
      alternative = document.createElement("canvas")
      surface.append(alternative)
    }
    const w = surface.clientWidth, h = surface.clientHeight
    const size = box(w, h)
    fit(alternative, size.w, size.h, Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(1_750_000 / (size.w * size.h))))
    const ctx = alternative.getContext("2d", { alpha: false })
    if (!ctx) throw new Error("此浏览器无法绘制画布")
    if (painted(wall)) paint(ctx)
    else {
      software ||= softwareRenderer(ctx)
      software(sceneOf(wall))
    }
    alternative.style.opacity = "1"
    mark("2d", wall)
  }
  function render() {
    if (document.hidden) return
    const w = surface.clientWidth, h = surface.clientHeight
    if (!w || !h) return
    const size = box(w, h)
    const scale = Math.min(Math.max(1.35, devicePixelRatio || 1), 2, Math.sqrt(5_000_000 / (size.w * size.h)))
    const key = [w, h, scale, wall, fitMode() ? "fit" : "fill", painted(wall) ? mood() : ""].join("/")
    if (key === previous) return
    previous = key
    if (gpuEnabled && !gl?.isContextLost()) {
      try {
        fit(canvas, size.w, size.h, scale)
        gl ||= canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" })
        if (gl) {
          if (painted(wall)) {
            raster ||= rasterRenderer(gl)
            raster.render(paint)
          } else {
            terrain ||= terrainRenderer(gl)
            terrain.render(sceneOf(wall))
          }
          if (gl.isContextLost()) return
          alternative?.remove()
          alternative = software = undefined
          canvas.style.opacity = "1"
          mark("webgl2", wall)
          return
        }
        gpuEnabled = false
      } catch (error) {
        console.warn("WebGL 2 暂不可用，改用软件绘制。", error)
        terrain?.dispose(); terrain = undefined
        raster?.dispose(); raster = undefined
        gpuEnabled = false
      }
    }
    try {
      drawSoftware()
    } catch (error) {
      if (alternative) alternative.style.opacity = "0"
      mark("css")
      console.warn("桌面已切换到简洁背景。", error)
    }
  }
  requestRepaint = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(render)
  }
  const size = new ResizeObserver(requestRepaint)
  size.observe(surface)
  const themeWatch = new MutationObserver(requestRepaint)
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-fit"] })
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault()
    terrain = undefined
    raster = undefined
    previous = ""
    requestRepaint()
  })
  canvas.addEventListener("webglcontextrestored", () => {
    gpuEnabled = true
    previous = ""
    requestRepaint()
  })
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(frame)
    else requestRepaint()
  })
  window.addEventListener("pagehide", e => {
    if (e.persisted) return
    cancelAnimationFrame(frame)
    size.disconnect()
    themeWatch.disconnect()
    terrain?.dispose()
    raster?.dispose()
  })
}
