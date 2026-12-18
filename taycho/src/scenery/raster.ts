import screenVertex from "./screen.vert.glsl"
import rasterFragment from "./raster.frag.glsl"

// Presents a procedurally painted 2D canvas through the same WebGL 2 context
// used by the terrain presets. Keeping one canvas and one engine keeps the
// wallpaper API consistent when themes or presets change.
export function rasterRenderer(gl: WebGL2RenderingContext) {
  const vertex = gl.createShader(gl.VERTEX_SHADER)!
  gl.shaderSource(vertex, screenVertex)
  gl.compileShader(vertex)
  const fragment = gl.createShader(gl.FRAGMENT_SHADER)!
  gl.shaderSource(fragment, "#version 300 es\n" + rasterFragment)
  gl.compileShader(fragment)
  if (!gl.getShaderParameter(vertex, gl.COMPILE_STATUS) || !gl.getShaderParameter(fragment, gl.COMPILE_STATUS)) {
    throw new Error("纸面绘制着色器不可用")
  }
  const program = gl.createProgram()!
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    throw new Error("纸面绘制程序不可用")
  }
  const view = gl.getUniformLocation(program, "view")
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const source = document.createElement("canvas")
  function render(paint: (ctx: CanvasRenderingContext2D) => void) {
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
    if (source.width !== w || source.height !== h) {
      source.width = w
      source.height = h
    }
    const ctx = source.getContext("2d", { alpha: false })
    if (!ctx) throw new Error("此浏览器无法绘制纸面背景")
    paint(ctx)
    gl.viewport(0, 0, w, h)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.useProgram(program)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.uniform1i(view, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (gl.getError() !== gl.NO_ERROR && !gl.isContextLost()) throw new Error("纸面背景呈现失败")
  }
  function dispose() {
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
  return { render, dispose }
}
