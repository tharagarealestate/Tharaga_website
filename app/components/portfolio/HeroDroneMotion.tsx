'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Drone-style motion over the existing hero photograph — the picture itself is unchanged.
 *
 * Modelled on aerial real-estate films (e.g. whitepuppiesrealty.com's hero): the camera slowly
 * pushes forward and arcs sideways, so the near ground slides more than the tree line and the
 * sky barely moves. We recreate that parallax from a single still by treating the frame as a
 * depth field — sky far, horizon middle, field near — and warping it smoothly in a shader.
 * Unlike a video, it eases out and back, so the loop never cuts.
 *
 * The <Image> underneath stays the first paint (LCP); this canvas fades in over it once ready.
 * Reduced-motion users and browsers without WebGL keep the still photograph.
 */

const VERT = `
attribute vec2 p;
varying vec2 v;
void main() {
  v = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`

const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D tex;
uniform vec2 res;   // canvas size (px)
uniform vec2 img;   // image size (px)
uniform vec2 focus; // object-position, as in CSS object-position
uniform float u;    // camera progress 0..1 (eased ping-pong)

void main() {
  // object-fit: cover, with the same focal point as the <Image>
  float s = max(res.x / img.x, res.y / img.y);
  vec2 size = img * s;
  vec2 off = (res - size) * focus;
  vec2 uv = (v * res - off) / size;

  // Depth: sky, hills and the tree line share the far plane (no leaning trees); the field below rises to 1
  float d = smoothstep(0.66, 1.06, uv.y);
  d = d * d * (3.0 - 2.0 * d);

  // Camera: push in (near ground grows more), arc sideways and ease down toward the land
  vec2 c = vec2(0.62, 0.56);
  float zoom = 1.07 + u * (0.02 + 0.075 * d);
  vec2 pan = vec2(
    (u - 0.5) * -(0.010 + 0.045 * d),
    (u - 0.5) *  (0.006 + 0.022 * d)
  );
  vec2 q = c + (uv - c) / zoom + pan;
  q = clamp(q, vec2(0.001), vec2(0.999));
  gl_FragColor = texture2D(tex, q);
}`

const PERIOD = 26 // seconds for a full out-and-back flight

export function HeroDroneMotion({ focusX = 0.62, focusY = 0.5 }: { focusX?: number; focusY?: number }) {
  const holder = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cv = canvas.current
    const host = holder.current?.parentElement
    if (!cv || !host) return

    const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' })
    if (!gl) return

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null
    }
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()!
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = U('res'), uImg = U('img'), uFocus = U('focus'), uU = U('u')
    gl.uniform2f(uFocus, focusX, focusY)

    let raf = 0
    let visible = true
    let alive = true
    let t0 = performance.now()
    let imgW = 1, imgH = 1

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(cv.clientWidth * dpr))
      const h = Math.max(1, Math.round(cv.clientHeight * dpr))
      if (cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
        gl.viewport(0, 0, w, h)
      }
      gl.uniform2f(uRes, w, h)
    }

    const frame = (now: number) => {
      if (!alive) return
      const phase = ((now - t0) / 1000 / PERIOD) % 1
      gl.uniform1f(uU, 0.5 - 0.5 * Math.cos(phase * Math.PI * 2)) // smooth out-and-back
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (visible && !document.hidden) raf = requestAnimationFrame(frame)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (visible && !document.hidden) raf = requestAnimationFrame(frame)
    }

    // Use exactly the photograph the <Image> already loaded (same URL, same crop source)
    const photo = host.querySelector('img') as HTMLImageElement | null
    const load = () => {
      const src = photo?.currentSrc || photo?.src
      if (!src) return
      const im = new window.Image()
      im.crossOrigin = 'anonymous'
      im.decoding = 'async'
      im.onload = () => {
        if (!alive) return
        try {
          const tex = gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D, tex)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im)
        } catch {
          return // cross-origin or decode issue: keep the still photograph
        }
        imgW = im.naturalWidth
        imgH = im.naturalHeight
        gl.uniform2f(uImg, imgW, imgH)
        resize()
        t0 = performance.now()
        gl.uniform1f(uU, 0)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        setReady(true)
        start()
      }
      im.src = src
    }
    if (photo && photo.complete && photo.naturalWidth) load()
    else photo?.addEventListener('load', load, { once: true })

    const ro = new ResizeObserver(() => resize())
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      start()
    })
    io.observe(cv)
    const onVis = () => start()
    document.addEventListener('visibilitychange', onVis)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      photo?.removeEventListener('load', load)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [focusX, focusY])

  return (
    <div ref={holder} aria-hidden className="pointer-events-none absolute inset-0">
      <canvas
        ref={canvas}
        className={`tharaga-grade absolute inset-0 h-full w-full transition-opacity duration-[1600ms] ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
