// Two procedural wallpapers in the macOS 27 "Golden Gate" spirit. Both are
// authored as vector shapes on a 1536 × 864 board so no raster source ships
// with the page. The canvases are rendered once per size and theme.

export type ArtTheme = "light" | "dark"

type Stops = [number, string][]
type Ctx = CanvasRenderingContext2D

function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: Stops, alpha = 1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  for (const [at, color] of stops) g.addColorStop(at, color)
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.fill()
  ctx.globalAlpha = 1
}

function radial(ctx: Ctx, x: number, y: number, r: number, inner: string, outer: string, alpha = 1, ratio = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(ratio, 1)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, inner)
  g.addColorStop(1, outer)
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.globalAlpha = 1
}

function ridge(ctx: Ctx, path: () => void, color: string, width: number, halo: string, shadow: string) {
  ctx.save()
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  if (halo !== "none") {
    ctx.strokeStyle = halo
    ctx.globalAlpha = .16
    ctx.lineWidth = width * 8
    ctx.beginPath(); path(); ctx.stroke()
    ctx.globalAlpha = .3
    ctx.lineWidth = width * 3.2
    ctx.beginPath(); path(); ctx.stroke()
    ctx.globalAlpha = 1
  }
  ctx.beginPath(); path()
  ctx.shadowColor = shadow
  ctx.shadowBlur = 11
  ctx.shadowOffsetX = 3
  ctx.shadowOffsetY = 4
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  ctx.shadowColor = "transparent"
  ctx.globalAlpha = .62
  ctx.lineWidth = Math.max(.7, width * .34)
  ctx.strokeStyle = "#ffffff"
  ctx.stroke()
  ctx.restore()
}

/* ----------------------------- Celosia ----------------------------- */

// Folded-paper petals: a backdrop, four overlapping petals, and crisp
// light-catching ridges. Coordinates are in the 1536 × 864 board.
function celosiaPaths() {
  const a = (ctx: Ctx) => {
    ctx.moveTo(545, -40)
    ctx.bezierCurveTo(582, 96, 548, 208, 468, 282)
    ctx.bezierCurveTo(376, 368, 244, 478, 148, 606)
    ctx.bezierCurveTo(92, 682, 42, 790, 6, 900)
  }
  const b = (ctx: Ctx) => {
    ctx.moveTo(-30, 874)
    ctx.bezierCurveTo(150, 614, 330, 452, 556, 364)
    ctx.bezierCurveTo(792, 276, 1030, 202, 1280, 104)
    ctx.bezierCurveTo(1400, 58, 1508, 16, 1590, -26)
  }
  const m = (ctx: Ctx) => {
    ctx.moveTo(1640, 132)
    ctx.bezierCurveTo(1378, 178, 1152, 258, 952, 362)
    ctx.bezierCurveTo(748, 468, 596, 630, 496, 910)
  }
  const r = (ctx: Ctx) => {
    ctx.moveTo(1548, -30)
    ctx.bezierCurveTo(1404, 142, 1286, 336, 1176, 556)
    ctx.bezierCurveTo(1114, 684, 1064, 800, 1042, 910)
  }
  return { a, b, m, r }
}

export function drawCelosia(ctx: Ctx, theme: ArtTheme = "light") {
  const W = ctx.canvas.width, H = ctx.canvas.height
  const s = Math.max(W / 1536, H / 864)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.translate((W - 1536 * s) / 2, (H - 864 * s) / 2)
  ctx.scale(s, s)
  ctx.beginPath(); ctx.rect(-4, -4, 1544, 872); ctx.clip()
  const dark = theme === "dark"
  const { a, b, m, r } = celosiaPaths()

  // Paper backdrop.
  ctx.beginPath(); ctx.rect(0, 0, 1536, 864)
  linear(ctx, 0, 0, 1536, 864, dark
    ? [[0, "#1a1b30"], [.32, "#272744"], [.58, "#21223c"], [.82, "#16182d"], [1, "#0e0f1f"]]
    : [[0, "#7e6549"], [.22, "#a78a5e"], [.42, "#cbb697"], [.58, "#d7cdc0"], [.74, "#b6b5c6"], [.9, "#9da9bc"], [1, "#8795aa"]])
  radial(ctx, 980, 120, 760, dark ? "#4b4b7b" : "#fff5e3", "transparent", dark ? .5 : .46, 1.25)
  radial(ctx, 60, 870, 700, dark ? "#060616" : "#3a2c20", "transparent", dark ? .6 : .5, 1.1)

  // Silver-blue right lobe.
  ctx.beginPath()
  ctx.moveTo(1548, -30)
  r(ctx)
  ctx.lineTo(1640, 910); ctx.lineTo(1640, -40); ctx.closePath()
  linear(ctx, 1360, 20, 1260, 864, dark
    ? [[0, "#484d78"], [.4, "#373d63"], [.8, "#222645"], [1, "#14172d"]]
    : [[0, "#ddd5cb"], [.36, "#c6c5cc"], [.72, "#a8b2c2"], [1, "#93a4b9"]])
  radial(ctx, 1480, 150, 300, dark ? "#6a6fa0" : "#fff8ed", "transparent", dark ? .23 : .45)

  // Deep violet ribbon folded across the lower centre.
  ctx.beginPath()
  m(ctx)
  ctx.lineTo(1090, 910); ctx.lineTo(1170, 910)
  ctx.lineTo(1640, 132); ctx.closePath()
  linear(ctx, 1060, 260, 720, 880, dark
    ? [[0, "#414470"], [.25, "#33355e"], [.55, "#1e2044"], [.82, "#131530"], [1, "#0d0e22"]]
    : [[0, "#c5bcc3"], [.16, "#9f98af"], [.4, "#7b7793"], [.64, "#5b5a7b"], [.85, "#424162"], [1, "#303050"]])
  radial(ctx, 1120, 320, 480, dark ? "#6a6ea6" : "#fbf2e5", "transparent", dark ? .2 : .26, .82)

  // Soft top-centre petal.
  ctx.beginPath()
  ctx.moveTo(552, -40)
  ctx.lineTo(1310, -40)
  ctx.bezierCurveTo(1250, 40, 1206, 116, 1080, 202)
  ctx.bezierCurveTo(934, 276, 742, 336, 512, 416)
  ctx.bezierCurveTo(566, 270, 584, 116, 552, -40)
  ctx.closePath()
  linear(ctx, 560, 240, 1130, 60, dark
    ? [[0, "#17182c"], [.36, "#262743"], [.72, "#3a3c60"], [1, "#50517b"]]
    : [[0, "#8d7259"], [.3, "#c5b098"], [.64, "#ede2d4"], [1, "#fbf6ee"]])
  radial(ctx, 1010, 90, 300, dark ? "#7a7fae" : "#ffffff", "transparent", dark ? .22 : .5, 1.2)

  // Dark fold between the left petal and the top petal.
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(545, -40); ctx.bezierCurveTo(582, 96, 548, 208, 468, 282)
  ctx.bezierCurveTo(500, 400, 560, 440, 620, 470)
  ctx.bezierCurveTo(690, 360, 700, 160, 660, -40); ctx.closePath()
  linear(ctx, 560, 40, 640, 400, dark
    ? [[0, "#0d0e1e"], [1, "rgba(25,26,45,0)"],]
    : [[0, "#5f4a3b"], [.55, "#7f6651"], [1, "rgba(140,115,88,0)"]], .8)
  ctx.restore()

  // Light middle ribbon, folded between the upper ridge and the violet petal.
  ctx.beginPath()
  b(ctx)
  ctx.lineTo(1640, 132)
  ctx.bezierCurveTo(1378, 178, 1152, 258, 952, 362)
  ctx.bezierCurveTo(748, 468, 596, 630, 496, 910)
  ctx.lineTo(-30, 910)
  ctx.closePath()
  linear(ctx, 170, 860, 1180, 190, dark
    ? [[0, "#24243f"], [.38, "#323252"], [.72, "#45456a"], [1, "#58577f"]]
    : [[0, "#6c5847"], [.26, "#96816c"], [.56, "#c2b09b"], [.8, "#e2d5c4"], [1, "#eee4d8"]])
  radial(ctx, 760, 420, 420, dark ? "#6b6c9b" : "#fff8ea", "transparent", dark ? .14 : .3, 1.5)

  // Warm left petal, the foremost fold.
  ctx.beginPath()
  ctx.moveTo(-40, -40); ctx.lineTo(545, -40)
  a(ctx)
  ctx.lineTo(-40, 900); ctx.closePath()
  linear(ctx, 400, 60, 40, 820, dark
    ? [[0, "#24253f"], [.42, "#1d1e35"], [1, "#111223"]]
    : [[0, "#c9a978"], [.35, "#bb9a6a"], [.7, "#a7865b"], [1, "#8a6d49"]])
  radial(ctx, 360, 130, 430, dark ? "#4c4c7a" : "#f6e3bb", "transparent", dark ? .2 : .42, 1.15)
  radial(ctx, 40, 840, 380, dark ? "#060614" : "#3d2d20", "transparent", dark ? .55 : .5)

  // Crisp ridges.
  const shade = dark ? "rgba(0,0,5,.62)" : "rgba(47,31,18,.42)"
  ridge(ctx, () => b(ctx), dark ? "#bfc5ec" : "#fffaf1", 2.6, dark ? "#9aa4e0" : "#fff7e6", shade)
  ridge(ctx, () => m(ctx), dark ? "#c4caf0" : "#fffaf2", 2.8, dark ? "#9aa4e0" : "#fff7e6", shade)
  ridge(ctx, () => r(ctx), dark ? "#b6bddf" : "#fff8ed", 2.2, dark ? "#8f9ad6" : "#fff3df", shade)
  ridge(ctx, () => a(ctx), dark ? "#aeb6dd" : "#fffaf0", 2.5, dark ? "#8793d0" : "#fff5e3", shade)

  // Gentle vignette to settle the corners.
  radial(ctx, 780, 420, 1060, "transparent", dark ? "#040512" : "#20150c", dark ? .55 : .28, 1.25)
  ctx.restore()
}

/* --------------------------- Golden Gate --------------------------- */

function quadratic(p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] {
  const u = 1 - t
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]
}

function tower(ctx: Ctx, cx: number, top: number, base: number, width: number, dark: boolean) {
  const lit = dark ? "#8f3a2f" : "#d4553a"
  const face = dark ? "#4a211f" : "#a03a2d"
  const glow = dark ? "#e67e58" : "#f58a61"
  const leg = width * .26
  const body = (x: number, w: number) => {
    ctx.beginPath()
    ctx.moveTo(x - w / 2, base)
    ctx.lineTo(x - w * .36, top + (base - top) * .1)
    ctx.lineTo(x - w * .33, top)
    ctx.lineTo(x + w * .33, top)
    ctx.lineTo(x + w * .36, top + (base - top) * .1)
    ctx.lineTo(x + w / 2, base)
    ctx.closePath()
  }
  // Portal legs on both sides, connected by crossbeams.
  for (const [dx, color] of [[-width * .34, lit], [width * .34, face]] as const) {
    ctx.save()
    ctx.translate(cx + dx, 0)
    body(0, leg)
    ctx.fillStyle = color
    ctx.fill()
    ctx.globalAlpha = .5
    ctx.fillStyle = glow
    ctx.fillRect(-leg * .1, top + (base - top) * .16, leg * .2, (base - top) * .78)
    ctx.restore()
  }
  const beams = 5
  for (let i = 0; i < beams; i++) {
    const t = .14 + i * .155
    const y = top + (base - top) * t
    const drop = 16 + i * 2.2
    const wdt = width * (.66 + i * .05)
    ctx.fillStyle = lit
    ctx.fillRect(cx - wdt / 2, y, wdt, drop)
    ctx.fillStyle = face
    ctx.fillRect(cx, y + 2.5, wdt / 2, drop - 2.5)
    ctx.fillStyle = glow
    ctx.globalAlpha = .55
    ctx.fillRect(cx - wdt / 2, y, wdt, 2.2)
    ctx.globalAlpha = 1
  }
  // Stepped art-deco crown.
  ctx.fillStyle = lit
  ctx.fillRect(cx - width * .43, top - 5, width * .86, 10)
  ctx.fillRect(cx - width * .26, top - 17, width * .52, 12)
  ctx.fillStyle = glow
  ctx.fillRect(cx - width * .43, top - 5, width * .86, 2.2)
  ctx.fillRect(cx - width * .26, top - 17, width * .52, 2)
}

export function drawBridge(ctx: Ctx, theme: ArtTheme = "light") {
  const W = ctx.canvas.width, H = ctx.canvas.height
  const s = Math.max(W / 1536, H / 864)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.translate((W - 1536 * s) / 2, (H - 864 * s) / 2)
  ctx.scale(s, s)
  ctx.beginPath(); ctx.rect(-4, -4, 1544, 872); ctx.clip()
  const dark = theme === "dark"
  const horizon = 600

  // Sky.
  ctx.beginPath(); ctx.rect(0, 0, 1536, horizon)
  linear(ctx, 0, 0, 0, horizon, dark
    ? [[0, "#060b22"], [.32, "#18214a"], [.58, "#503863"], [.8, "#a3585d"], [1, "#e8945f"]]
    : [[0, "#294a79"], [.26, "#5e6a90"], [.5, "#b67e78"], [.72, "#efad79"], [.9, "#ffd08a"], [1, "#ffe2ad"]])
  radial(ctx, 1050, horizon - 10, 520, dark ? "#f6a268" : "#fff3c8", "transparent", dark ? .4 : .72, 2.1)
  radial(ctx, 1050, horizon - 36, 140, dark ? "#ffc88a" : "#ffffff", "transparent", dark ? .48 : .85, 1.6)

  // Cloud streaks.
  const clouds: [number, number, number, number, string][] = [
    [300, 170, 360, 28, "rgba(255,196,164,.20)"],
    [1180, 120, 300, 22, "rgba(255,209,180,.2)"],
    [700, 330, 420, 32, "rgba(255,219,192,.22)"],
    [250, 420, 380, 26, "rgba(255,231,204,.26)"],
    [1220, 430, 320, 24, "rgba(255,226,190,.30)"],
    [850, 220, 260, 18, "rgba(180,150,190,.22)"]
  ]
  for (const [x, y, rx, ry, color] of clouds) {
    ctx.save(); ctx.translate(x, y); ctx.scale(rx / ry, 1)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry)
    g.addColorStop(0, color); g.addColorStop(1, "transparent")
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, ry, 0, Math.PI * 2); ctx.fill(); ctx.restore()
  }

  // Distant hills.
  ctx.fillStyle = dark ? "#181a34" : "#6f5261"
  ctx.beginPath(); ctx.moveTo(0, horizon)
  ctx.bezierCurveTo(120, 482, 250, 470, 390, 510)
  ctx.bezierCurveTo(480, 536, 560, 566, 650, horizon)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = dark ? "#13152c" : "#54445a"
  ctx.beginPath(); ctx.moveTo(0, horizon)
  ctx.bezierCurveTo(140, 540, 290, 526, 430, 566)
  ctx.bezierCurveTo(500, 584, 540, 596, 600, horizon)
  ctx.closePath(); ctx.fill()
  // The Marin headlands behind the far shore.
  ctx.fillStyle = dark ? "#0b0e22" : "#3c3247"
  ctx.beginPath(); ctx.moveTo(0, horizon); ctx.lineTo(0, 500)
  ctx.bezierCurveTo(130, 470, 260, 520, 360, 560)
  ctx.bezierCurveTo(430, 588, 520, 590, 620, horizon)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = dark ? "#0b1024" : "#43374d"
  ctx.beginPath(); ctx.moveTo(1300, horizon)
  ctx.bezierCurveTo(1390, 548, 1470, 536, 1536, 520)
  ctx.lineTo(1536, horizon); ctx.closePath(); ctx.fill()

  // Water.
  ctx.beginPath(); ctx.rect(0, horizon, 1536, 864 - horizon)
  linear(ctx, 0, horizon, 0, 864, dark
    ? [[0, "#2b2f54"], [.35, "#18213f"], [1, "#080f22"]]
    : [[0, "#8d7283"], [.32, "#5f6484"], [.7, "#32496f"], [1, "#1b2c4c"]])
  // Sun path on the bay.
  for (let i = 0; i < 46; i++) {
    const t = i / 45
    const y = horizon + 4 + Math.pow(t, 1.5) * 252
    const w = 30 + t * 260 + Math.sin(i * 2.3) * 26
    const x = 1050 + Math.sin(i * 1.7) * (16 + t * 70)
    ctx.fillStyle = dark
      ? `rgba(255,168,104,${.26 * (1 - t) + .04})`
      : `rgba(255,221,166,${.5 * (1 - t) + .06})`
    ctx.beginPath()
    ctx.ellipse(x, y, w, 1.6 + t * 2.4, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  // Reflection of the bridge.
  ctx.save()
  ctx.globalAlpha = dark ? .25 : .28
  ctx.fillStyle = dark ? "#e08255" : "#d86846"
  for (const [cx, wid] of [[700, 76], [1190, 62]] as const) {
    for (let i = 0; i < 16; i++) {
      const t = i / 15
      const y = horizon + 12 + t * 190
      const w = wid * (.66 + t * .6) + Math.sin(i * 1.9) * 8
      ctx.beginPath(); ctx.ellipse(cx + Math.sin(i * 2.1) * 8, y, w, 2.2, 0, 0, Math.PI * 2); ctx.fill()
    }
  }
  ctx.restore()
  // Foreground wave shadows.
  for (let i = 0; i < 24; i++) {
    const y = horizon + 26 + i * 10.4
    ctx.strokeStyle = dark ? `rgba(120,150,200,${.05 + (i % 3) * .02})` : `rgba(255,238,214,${.12 - (i / 24) * .06})`
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo((i * 137) % 900, y)
    ctx.bezierCurveTo(500 + (i * 61) % 500, y - 3, 980 + (i * 47) % 300, y + 3, 1536, y)
    ctx.stroke()
  }

  // Suspension cables.
  const deckY = (x: number) => 552 - (x + 20) * (14 / 1556)
  const anchorL: [number, number] = [330, deckY(330)]
  const topA: [number, number] = [700, 196]
  const topB: [number, number] = [1190, 262]
  const anchorR: [number, number] = [1600, deckY(1600)]
  const spanL: [number, number] = [520, 452]
  const spanM: [number, number] = [948, 606]
  const spanR: [number, number] = [1396, 452]
  const cable = dark ? "#5f2a26" : "#a83d2f"
  const cableLight = dark ? "#a85a44" : "#e26849"
  const cables: [ [number, number], [number, number], [number, number] ][] = [
    [anchorL, spanL, topA],
    [topA, spanM, topB],
    [topB, spanR, anchorR]
  ]
  for (const [p0, c, p1] of cables) {
    // Suspenders first.
    const count = 26
    ctx.strokeStyle = dark ? "rgba(74,36,34,.72)" : "rgba(176,64,48,.58)"
    ctx.lineWidth = 1.1
    for (let i = 1; i < count; i++) {
      const [x, y] = quadratic(p0, c, p1, i / count)
      if (y < deckY(x) - 6) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, deckY(x)); ctx.stroke() }
    }
    // Main cable.
    ctx.strokeStyle = dark ? cable : cableLight
    ctx.lineWidth = 4.4
    ctx.lineCap = "round"
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(c[0], c[1], p1[0], p1[1]); ctx.stroke()
    ctx.strokeStyle = dark ? "#7a3a30" : "#b54332"
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1] + 2); ctx.quadraticCurveTo(c[0], c[1] + 2, p1[0], p1[1] + 2); ctx.stroke()
  }

  // Road deck, lit from the sunset.
  ctx.fillStyle = dark ? "#2c1719" : "#5f2622"
  ctx.beginPath()
  ctx.moveTo(-20, 561); ctx.lineTo(1536, 547); ctx.lineTo(1536, 557); ctx.lineTo(-20, 571); ctx.closePath(); ctx.fill()
  ctx.fillStyle = dark ? "#6f3029" : "#b94430"
  ctx.beginPath()
  ctx.moveTo(-20, 552); ctx.lineTo(1536, 538); ctx.lineTo(1536, 548); ctx.lineTo(-20, 562); ctx.closePath(); ctx.fill()
  ctx.strokeStyle = dark ? "#d38a5d" : "#ffb37c"
  ctx.globalAlpha = .7; ctx.lineWidth = 1.8
  ctx.beginPath(); ctx.moveTo(-20, 551); ctx.lineTo(1536, 537); ctx.stroke()
  ctx.globalAlpha = 1
  // Railings, lamp posts and warm lamps.
  ctx.strokeStyle = dark ? "#4b211f" : "#8b3328"
  ctx.lineWidth = 1.8
  for (let x = 12; x < 1534; x += 36) {
    const y = deckY(x)
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 8); ctx.stroke()
  }
  ctx.beginPath(); ctx.moveTo(-20, deckY(-20) - 8); ctx.lineTo(1536, deckY(1536) - 8); ctx.stroke()
  for (let x = 40; x < 1530; x += 86) {
    const y = deckY(x) - 16
    const g = ctx.createRadialGradient(x, y, 0, x, y, 12)
    g.addColorStop(0, dark ? "rgba(255,197,126,.95)" : "rgba(255,224,170,.92)")
    g.addColorStop(.25, dark ? "rgba(255,176,104,.35)" : "rgba(255,214,154,.34)")
    g.addColorStop(1, "transparent")
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill()
  }

  // Towers.
  tower(ctx, 700, 158, 624, 64, dark)
  tower(ctx, 1190, 214, 624, 56, dark)

  // Foreground rocks lower left.
  ctx.fillStyle = dark ? "#0c1022" : "#272334"
  ctx.beginPath()
  ctx.moveTo(-20, 864)
  ctx.bezierCurveTo(40, 794, 120, 760, 186, 800)
  ctx.bezierCurveTo(238, 780, 300, 796, 340, 830)
  ctx.bezierCurveTo(420, 818, 500, 840, 560, 864)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = dark ? "#1b2136" : "#3c3546"
  ctx.beginPath()
  ctx.moveTo(30, 864)
  ctx.bezierCurveTo(70, 820, 126, 804, 180, 830)
  ctx.bezierCurveTo(220, 826, 260, 840, 286, 864)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = dark ? "rgba(219,138,92,.2)" : "rgba(255,186,132,.36)"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(42, 800); ctx.bezierCurveTo(100, 766, 160, 780, 200, 806)
  ctx.stroke()

  // Vignette.
  radial(ctx, 768, 430, 980, "transparent", dark ? "#02040e" : "#1a1020", dark ? .62 : .34, 1.2)
  ctx.restore()
}

/* ----------------------------- Tahoe ----------------------------- */

export function drawTahoe(ctx: Ctx, theme: ArtTheme = "light") {
  const W = ctx.canvas.width, H = ctx.canvas.height
  const s = Math.max(W / 1536, H / 864)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.translate((W - 1536 * s) / 2, (H - 864 * s) / 2)
  ctx.scale(s, s)
  ctx.beginPath(); ctx.rect(-4, -4, 1544, 872); ctx.clip()
  const dark = theme === "dark"

  // Shoreline sky and still water.
  ctx.beginPath(); ctx.rect(0, 0, 1536, 864)
  linear(ctx, 0, 0, 1536, 864, dark
    ? [[0, "#061026"], [.3, "#0b1d3d"], [.56, "#123c6d"], [.8, "#0c2850"], [1, "#050d20"]]
    : [[0, "#f3ead9"], [.24, "#d5e3ec"], [.46, "#a8d3e2"], [.7, "#62b4d2"], [.88, "#2f7fbe"], [1, "#1c4f95"]])
  radial(ctx, 930, 120, 720, dark ? "#2a4f8e" : "#fff6e6", "transparent", dark ? .35 : .55, 1.35)
  radial(ctx, 180, 780, 700, dark ? "#051225" : "#144d80", "transparent", dark ? .55 : .35, 1.1)

  // Soft distant ridge behind the water.
  ctx.beginPath()
  ctx.moveTo(-40, 560)
  ctx.bezierCurveTo(180, 470, 330, 520, 520, 470)
  ctx.bezierCurveTo(690, 426, 820, 520, 980, 500)
  ctx.bezierCurveTo(1160, 478, 1320, 420, 1580, 520)
  ctx.lineTo(1580, 900); ctx.lineTo(-40, 900); ctx.closePath()
  linear(ctx, 0, 470, 0, 864, dark
    ? [[0, "#173a63"], [.5, "#0e294d"], [1, "#07162f"]]
    : [[0, "#a7cfdc"], [.42, "#79b9d3"], [.78, "#3a8cc1"], [1, "#1c5a9c"]], .95)

  // Pale shallow water band on the left.
  ctx.beginPath()
  ctx.moveTo(-40, 700)
  ctx.bezierCurveTo(160, 630, 330, 660, 470, 720)
  ctx.bezierCurveTo(360, 790, 200, 850, -40, 900)
  ctx.closePath()
  linear(ctx, 0, 640, 300, 900, dark
    ? [[0, "#2c6e96"], [.5, "#1f5684"], [1, "#10385f"]]
    : [[0, "#d8edf0"], [.45, "#a6dce4"], [1, "#5eb6cc"]], .92)

  // Deep blue lake ribbon sweeping across the right.
  ctx.beginPath()
  ctx.moveTo(1640, 30)
  ctx.bezierCurveTo(1380, 160, 1120, 360, 920, 560)
  ctx.bezierCurveTo(760, 720, 610, 820, 470, 920)
  ctx.lineTo(1640, 920); ctx.closePath()
  linear(ctx, 1460, 120, 620, 880, dark
    ? [[0, "#1d4f9b"], [.32, "#123b80"], [.68, "#0a2557"], [1, "#05122e"]]
    : [[0, "#4f9bea"], [.3, "#2c6cd6"], [.62, "#1647a6"], [.86, "#0d3380"], [1, "#08215f"]])
  radial(ctx, 1370, 160, 440, dark ? "#5f9de8" : "#d6eeff", "transparent", dark ? .22 : .42, 1.4)

  // Secondary bright blue fold rising from the bottom right.
  ctx.beginPath()
  ctx.moveTo(1640, 390)
  ctx.bezierCurveTo(1380, 480, 1160, 630, 990, 780)
  ctx.bezierCurveTo(910, 850, 830, 900, 760, 920)
  ctx.lineTo(1640, 920); ctx.closePath()
  linear(ctx, 1540, 480, 900, 860, dark
    ? [[0, "#2b66c2"], [.5, "#143c83"], [1, "#09204d"]]
    : [[0, "#7cc2f8"], [.34, "#3d8de6"], [.72, "#1f5bb8"], [1, "#133d8b"]])

  // Silvery crest along the fold, like light sliding over the lake.
  const crest = (c: Ctx) => {
    c.moveTo(1640, 30)
    c.bezierCurveTo(1380, 160, 1120, 360, 920, 560)
    c.bezierCurveTo(760, 720, 610, 820, 470, 920)
  }
  ridge(ctx, () => crest(ctx), dark ? "#a9c9f4" : "#f4fbff", 3, dark ? "#7fb3f2" : "#e6f6ff", dark ? "rgba(0,4,16,.55)" : "rgba(12,40,84,.28)")
  const crest2 = (c: Ctx) => {
    c.moveTo(1640, 390)
    c.bezierCurveTo(1380, 480, 1160, 630, 990, 780)
    c.bezierCurveTo(910, 850, 830, 900, 760, 920)
  }
  ridge(ctx, () => crest2(ctx), dark ? "#9dc3f2" : "#eef9ff", 2.4, dark ? "#7fb3f2" : "#e6f6ff", dark ? "rgba(0,4,16,.5)" : "rgba(12,40,84,.22)")

  // Shallow sparkle strokes.
  for (let i = 0; i < 16; i++) {
    const y = 640 + i * 12
    ctx.strokeStyle = dark ? `rgba(150,200,255,${.08 + (i % 3) * .025})` : `rgba(255,255,255,${.24 - (i % 4) * .035})`
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(800 + (i * 71) % 360, y)
    ctx.bezierCurveTo(1020, y - 4, 1280, y + 4, 1520, y - 2)
    ctx.stroke()
  }

  radial(ctx, 760, 430, 1000, "transparent", dark ? "#01050f" : "#0e2f55", dark ? .5 : .22, 1.2)
  ctx.restore()
}

/* ----------------------------- Redwood ----------------------------- */

// A California redwood grove at sunrise: layered trunks, warm light shafts,
// low mist and fern-covered ground. Drawn procedurally on the 1536 × 864 board.
export function drawRedwood(ctx: Ctx, theme: ArtTheme = "light") {
  const W = ctx.canvas.width, H = ctx.canvas.height
  const s = Math.max(W / 1536, H / 864)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.translate((W - 1536 * s) / 2, (H - 864 * s) / 2)
  ctx.scale(s, s)
  ctx.beginPath(); ctx.rect(-4, -4, 1544, 872); ctx.clip()
  const dark = theme === "dark"

  // Morning sky glimpsed through the canopy.
  ctx.beginPath(); ctx.rect(0, 0, 1536, 864)
  linear(ctx, 520, -20, 760, 900, dark
    ? [[0, "#2b2428"], [.28, "#4a3028"], [.58, "#2c2220"], [1, "#111014"]]
    : [[0, "#fff1d4"], [.24, "#f7d7ae"], [.52, "#d8b487"], [.78, "#8b7f60"], [1, "#3c4030"]])

  // Low sun and mist blooms.
  radial(ctx, 1080, 180, 620, dark ? "#f3b27a" : "#fff5d9", "transparent", dark ? .34 : .78, 1.25)
  radial(ctx, 1080, 190, 180, dark ? "#ffd9a0" : "#ffffff", "transparent", dark ? .36 : .8, 1.1)
  radial(ctx, 380, 700, 640, dark ? "#101722" : "#cfd9c2", "transparent", dark ? .5 : .28, 1.4)

  // Distant grove silhouettes.
  const distant: [number, number][] = [[90, 34], [190, 26], [280, 40], [450, 30], [570, 36], [690, 24], [820, 38], [960, 28], [1120, 34], [1250, 26], [1380, 38], [1480, 30]]
  for (const [x, w] of distant) {
    ctx.fillStyle = dark ? "rgba(28,24,26,.85)" : "rgba(86,92,68,.55)"
    ctx.fillRect(x, 110, w, 760)
    ctx.beginPath(); ctx.ellipse(x + w / 2, 120, w * 1.9, 130, 0, 0, Math.PI * 2); ctx.fill()
  }

  // Diagonal light shafts through the grove.
  const apex: [number, number] = [1080, -80]
  for (let i = 0; i < 5; i++) {
    const a = (108 + i * 8.5) * Math.PI / 180
    const spread = .042 + i * .004
    const len = 1350
    const x1 = apex[0] + Math.cos(a - spread) * len, y1 = apex[1] + Math.sin(a - spread) * len
    const x2 = apex[0] + Math.cos(a + spread) * len, y2 = apex[1] + Math.sin(a + spread) * len
    const ex = apex[0] + Math.cos(a) * len, ey = apex[1] + Math.sin(a) * len
    const g = ctx.createLinearGradient(apex[0], apex[1], ex, ey)
    const tone = dark ? "255,205,150" : "255,246,214"
    g.addColorStop(0, `rgba(${tone},${.34 - i * .035})`)
    g.addColorStop(.55, `rgba(${tone},${.14 - i * .015})`)
    g.addColorStop(1, "transparent")
    ctx.fillStyle = g
    ctx.beginPath(); ctx.moveTo(apex[0], apex[1]); ctx.lineTo(x1, y1); ctx.lineTo(ex, ey); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill()
  }

  // Redwood trunks: bark gradients, vertical grooves and warm rim light.
  type Trunk = [number, number, number, number]
  const trunks: Trunk[] = [
    [146, 92, -6, 0], [320, 54, 3, 0], [482, 108, 5, 0], [668, 42, -3, 0],
    [788, 74, 2, 0], [934, 36, 4, 0], [1164, 88, -4, 0], [1328, 60, 3, 0], [1452, 102, -2, 0]
  ]
  for (const [x, w, lean] of trunks) {
    ctx.save()
    ctx.translate(x, 0)
    ctx.transform(1, 0, lean / 520, 1, 0, 0)
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0)
    if (dark) {
      g.addColorStop(0, "#1a1214"); g.addColorStop(.26, "#4b2a22"); g.addColorStop(.58, "#7c4430"); g.addColorStop(.82, "#b0663f"); g.addColorStop(1, "#3a211c")
    } else {
      g.addColorStop(0, "#4a2d23"); g.addColorStop(.24, "#8d5538"); g.addColorStop(.55, "#c07a4c"); g.addColorStop(.8, "#e7a26a"); g.addColorStop(1, "#6a3d2b")
    }
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(-w * .42, 0); ctx.lineTo(w * .42, 0)
    ctx.lineTo(w * .5, 880); ctx.lineTo(-w * .5, 880); ctx.closePath()
    ctx.fill()
    // Bark grooves.
    for (let k = 0; k < Math.max(3, Math.round(w / 9)); k++) {
      const t = (k + .5) / Math.max(3, Math.round(w / 9))
      ctx.strokeStyle = dark ? `rgba(10,7,8,${.18 + (k % 2) * .1})` : `rgba(64,34,24,${.18 + (k % 2) * .1})`
      ctx.lineWidth = 1.4 + (k % 3) * .6
      const jitter = ((x * 7 + k * 53) % 21) - 10
      ctx.beginPath()
      ctx.moveTo(-w * .42 + t * w * .84, 0)
      ctx.bezierCurveTo(-w * .42 + t * w * .84 + jitter, 300, -w * .46 + t * w * .92 - jitter, 588, -w * .5 + t * w, 880)
      ctx.stroke()
    }
    // Warm rim on the sun-facing side.
    ctx.strokeStyle = dark ? "rgba(255,186,120,.2)" : "rgba(255,224,170,.45)"
    ctx.lineWidth = 2.2
    ctx.beginPath(); ctx.moveTo(w * .44, 10); ctx.lineTo(w * .5, 870); ctx.stroke()
    // Canopy shadow at the top of each trunk.
    ctx.fillStyle = dark ? "rgba(12,12,14,.7)" : "rgba(38,52,34,.66)"
    ctx.beginPath(); ctx.ellipse(0, 64, w * 1.55, 120, 0, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
  }

  // Foliage clusters in the upper canopy.
  const clusters: [number, number, number, string][] = [
    [120, 70, 210, "26,46,30"], [360, 44, 250, "22,42,28"], [610, 86, 230, "30,52,32"],
    [840, 50, 260, "24,44,30"], [1090, 72, 240, "32,54,34"], [1370, 58, 260, "22,40,28"]
  ]
  for (const [x, y, r, rgb] of clusters) {
    ctx.fillStyle = dark ? `rgba(12,16,14,.82)` : `rgba(${rgb},.62)`
    for (let k = 0; k < 4; k++) {
      ctx.beginPath()
      ctx.ellipse(x + (k - 1.5) * r * .32, y + (k % 2) * 26, r * .56, r * .32, (k - 1.5) * .18, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  // Pendant branches with sunlit leaves.
  for (const [x, y, r] of [[560, 190, 76], [1010, 230, 92], [1280, 170, 68]] as const) {
    ctx.strokeStyle = dark ? "rgba(34,22,18,.9)" : "rgba(74,44,30,.85)"
    ctx.lineWidth = 5
    ctx.beginPath(); ctx.moveTo(x - r, y - 90); ctx.quadraticCurveTo(x, y - 40, x + r, y + 10); ctx.stroke()
    ctx.fillStyle = dark ? "rgba(40,64,40,.75)" : "rgba(86,116,60,.72)"
    for (let k = 0; k < 6; k++) {
      ctx.beginPath()
      ctx.ellipse(x - r * .8 + k * r * .32, y - 48 + Math.sin(k * 1.7) * 26, r * .24, r * .12, k * .5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Ground: ferns, duff and warm backlight.
  ctx.beginPath()
  ctx.moveTo(-20, 742)
  ctx.bezierCurveTo(300, 706, 640, 770, 960, 734)
  ctx.bezierCurveTo(1210, 706, 1400, 746, 1560, 720)
  ctx.lineTo(1560, 880); ctx.lineTo(-20, 880); ctx.closePath()
  linear(ctx, 0, 720, 0, 880, dark
    ? [[0, "#181c14"], [.45, "#1a1b12"], [1, "#0b0c09"]]
    : [[0, "#4f5b32"], [.42, "#394526"], [1, "#1f2716"]])
  for (let i = 0; i < 26; i++) {
    const x = (i * 67 + (i % 3) * 23) % 1540
    const y = 760 + (i % 5) * 18
    ctx.strokeStyle = dark ? `rgba(64,78,42,${.36 + (i % 3) * .1})` : `rgba(${78 + (i % 4) * 16},${106 + (i % 3) * 10},52,${.44 + (i % 3) * .12})`
    ctx.lineWidth = 2.4
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI / 2 + (k - 1.5) * .42
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 26 - 8, y - 18, x + Math.cos(a) * 54, y - 30 + Math.abs(k - 1.5) * 10); ctx.stroke()
    }
  }
  // Mist bands low in the grove.
  for (let i = 0; i < 3; i++) {
    const y = 520 + i * 96
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 54)
    g.addColorStop(0, "transparent")
    g.addColorStop(.5, dark ? "rgba(188,170,150,.08)" : "rgba(255,244,220,.20)")
    g.addColorStop(1, "transparent")
    ctx.fillStyle = g
    ctx.fillRect(0, y - 40, 1536, 94)
  }
  radial(ctx, 1080, 220, 560, dark ? "#ffbf85" : "#fff2c8", "transparent", dark ? .16 : .32, 1.15)
  ctx.restore()
}

/* ---------------------------- Macintosh ---------------------------- */

const MAC_GLYPHS: string[][] = [
  // Compact Mac with a smiling face.
  [
    "..##########..",
    ".############.",
    ".##........##.",
    ".##........##.",
    ".##.##..##.##.",
    ".##.##..##.##.",
    ".##........##.",
    ".##........##.",
    ".##.#....#.##.",
    ".##..####..##.",
    ".##........##.",
    ".##........##.",
    ".############.",
    "..##########..",
    "....######....",
    "....######...."
  ],
  // Pointer arrow.
  [
    "#.......",
    "##......",
    "###.....",
    "####....",
    "#####...",
    "######..",
    "#######.",
    "###..#..",
    "#.#..#..",
    "..#.#...",
    "...#...."
  ],
  // Telephone handset.
  [
    ".###..###.",
    "##########",
    "##..##..##",
    "##..##..##",
    "##..##..##",
    "##########",
    ".###..###.",
    "..#....#..",
    "..#....#..",
    ".###..###."
  ],
  // Apple with a leaf.
  [
    ".....###..",
    "....###...",
    "...####...",
    "..######..",
    ".###..###.",
    "###....###",
    "###....###",
    "###....###",
    ".###..###.",
    "..######..",
    "...####...",
    "....##...."
  ],
  // Bird in flight.
  [
    "....##....",
    "...###....",
    "..####.#..",
    ".#####.##.",
    "##########",
    ".#######..",
    "..####....",
    "...##.....",
    "..#...#...",
    ".#.....#.."
  ],
  // Floppy disk.
  [
    "##########",
    "##..##..##",
    "##..##..##",
    "##########",
    "#........#",
    "#.######.#",
    "#.######.#",
    "#.######.#",
    "#.######.#",
    "##########"
  ],
  // Laptop.
  [
    "...########...",
    "...#......#...",
    "...#......#...",
    "...#......#...",
    "...#......#...",
    "...########...",
    "..##########..",
    ".############.",
    ".............."
  ],
  // Pixel hand.
  [
    "....##....",
    "....##....",
    "....##....",
    "....##....",
    ".########.",
    "##########",
    "##########",
    "##########",
    ".########.",
    "..######.."
  ]
]

export function drawMacintosh(ctx: Ctx, theme: ArtTheme = "light") {
  const W = ctx.canvas.width, H = ctx.canvas.height
  const s = Math.max(W / 1536, H / 864)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.translate((W - 1536 * s) / 2, (H - 864 * s) / 2)
  ctx.scale(s, s)
  ctx.beginPath(); ctx.rect(-4, -4, 1544, 872); ctx.clip()
  const dark = theme === "dark"

  ctx.beginPath(); ctx.rect(0, 0, 1536, 864)
  linear(ctx, 200, 0, 1340, 864, dark
    ? [[0, "#34363c"], [.45, "#25262a"], [1, "#17181b"]]
    : [[0, "#f1f2f4"], [.42, "#dfe1e5"], [.78, "#c8ccd3"], [1, "#b6bbc4"]])
  radial(ctx, 1060, 160, 800, dark ? "#6a6d76" : "#ffffff", "transparent", dark ? .3 : .6, 1.3)
  radial(ctx, 240, 820, 780, dark ? "#0a0b0d" : "#8e96a3", "transparent", dark ? .55 : .32, 1.1)

  // Halftone field: small dots grow toward the corners.
  const tone = dark ? "214 217 225" : "82 92 108"
  for (let gy = 24; gy < 864; gy += 13) {
    for (let gx = 20; gx < 1536; gx += 13) {
      const bias = (gx / 1536 + gy / 864) / 2
      if (((gx + gy) / 13 | 0) % 2 === 0) continue
      const r = .65 + Math.min(1, Math.abs(bias - .48) * 2.4) * 1.6
      ctx.fillStyle = `rgba(${tone} / ${dark ? .2 : .15})`
      ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill()
    }
  }

  // Scattered classic Macintosh pixel icons.
  const placements: [number, number, number, number, number][] = [
    [0, 144, 132, 7, -12],
    [6, 458, 760, 8, 8],
    [2, 762, 120, 9, 14],
    [1, 1020, 280, 8, -18],
    [4, 1260, 150, 7, 6],
    [3, 1300, 520, 8, -8],
    [5, 1050, 640, 8, 12],
    [7, 620, 690, 7, -14],
    [2, 330, 300, 7, 22],
    [3, 930, 430, 7, 10],
    [0, 1350, 690, 7, 10],
    [1, 70, 240, 7, 26],
    [6, 640, 200, 6, -7],
    [4, 240, 600, 7, -16],
    [5, 820, 820, 6, -6],
    [3, 150, 470, 6, 12],
    [1, 1160, 95, 7, 8],
    [7, 1450, 240, 7, 18],
    [6, 1180, 360, 6, 4],
    [2, 1300, 780, 6, -10]
  ]
  for (const [idx, x, y, size, angle] of placements) {
    const glyph = MAC_GLYPHS[idx]
    if (!glyph) continue
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((angle * Math.PI) / 180)
    const unit = size
    ctx.fillStyle = dark ? "rgba(224 228 236 / .62)" : "rgba(74 82 96 / .58)"
    glyph.forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] === "#") ctx.fillRect(col * unit, row * unit, unit - .6, unit - .6)
      }
    })
    ctx.restore()
  }

  // A big, slightly tilted happy Mac anchors the left third.
  ctx.save()
  ctx.translate(410, 238)
  ctx.rotate(-.1)
  ctx.fillStyle = dark ? "rgba(236 239 245 / .9)" : "rgba(44 48 56 / .88)"
  const big = MAC_GLYPHS[0]!
  big.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === "#") ctx.fillRect(col * 8, row * 8, 7.4, 7.4)
    }
  })
  ctx.restore()
  ctx.save()
  ctx.translate(1080, 430)
  ctx.rotate(.16)
  ctx.fillStyle = dark ? "rgba(236 239 245 / .45)" : "rgba(44 48 56 / .4)"
  const second = MAC_GLYPHS[5]!
  second.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === "#") ctx.fillRect(col * 7, row * 7, 6.4, 6.4)
    }
  })
  ctx.restore()

  // Soft edge light and vignette.
  radial(ctx, 768, 432, 1000, "transparent", dark ? "#050608" : "#4c5360", dark ? .55 : .26, 1.2)
  ctx.restore()
}
