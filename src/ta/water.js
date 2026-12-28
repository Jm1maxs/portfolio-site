import fragment from './river.frag?raw'
const vertex = `#version 300 es
void main(){
  vec2 p=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
  gl_Position=vec4(p*2.-1.,0.,1.);
}`

export function river(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) throw Error('WebGL unavailable')
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const why = gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      gl.deleteProgram(program)
      throw Error(why)
    }
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw Error(log)
  }
  gl.useProgram(program)
  const location = key => gl.getUniformLocation(program, key)
  const time = location('time')
  const resolution = location('resolution')
  const layer = location('layer')
  let elapsed = 1.2, last = 0, frame = 0, visible = false, running = false
  function draw() {
    gl.uniform1f(time, elapsed)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function tick(now) {
    if (!visible || document.hidden || !running) return
    if (now - last >= 1000 / 16) {
      elapsed += Math.min((now - last) / 1000, .15)
      last = now
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    last = performance.now()
    draw()
    tick(last)
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  const resizer = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 1.25, 960 / Math.max(1, canvas.clientWidth))
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(resolution, canvas.width, canvas.height)
    draw()
  })
  resizer.observe(canvas)
  observer.observe(canvas)
  document.addEventListener('visibilitychange', sync)
  return {
    update(values, mode, play) {
      for (const [name, val] of Object.entries(values)) gl.uniform1f(location(name), val)
      gl.uniform1i(layer, mode)
      running = play
      sync()
    },
    dispose() {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
      resizer.disconnect()
      observer.disconnect()
      gl.deleteProgram(program)
    }
  }
}