import { useEffect, useRef, useState } from 'react'
import { Mesh, Program, Renderer, Triangle } from 'ogl'
import './SideRays.css'

// The rays are deliberately slow-moving. Capping their draw rate keeps the full-screen
// fragment shader from competing with the opening sequence without making motion look stepped.
const TARGET_FRAME_INTERVAL = 1000 / 30
const MAX_DEVICE_PIXEL_RATIO = 1.25
const MAX_RENDER_PIXELS = 4_000_000

const hexToRgb = (hex) => {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return match
    ? [parseInt(match[1], 16) / 255, parseInt(match[2], 16) / 255, parseInt(match[3], 16) / 255]
    : [1, 1, 1]
}

const originToFlip = (origin) => {
  switch (origin) {
    case 'top-left': return [1, 0]
    case 'bottom-right': return [0, 1]
    case 'bottom-left': return [1, 1]
    default: return [0, 0]
  }
}

const getRenderPixelRatio = (width, height) => {
  const devicePixelRatio = window.devicePixelRatio || 1
  const pixelBudgetRatio = Math.sqrt(MAX_RENDER_PIXELS / Math.max(width * height, 1))

  return Math.min(devicePixelRatio, MAX_DEVICE_PIXEL_RATIO, pixelBudgetRatio)
}

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ))

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(mediaQuery.matches)
    updatePreference()
    mediaQuery.addEventListener('change', updatePreference)
    return () => mediaQuery.removeEventListener('change', updatePreference)
  }, [])

  return reducedMotion
}

const vertexShader = `
attribute vec2 position;

void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`

const fragmentShader = `precision highp float;

uniform float iTime;
uniform vec2 iResolution;
uniform float iSpeed;
uniform vec3 iRayColor1;
uniform vec3 iRayColor2;
uniform float iIntensity;
uniform float iSpread;
uniform float iFlipX;
uniform float iFlipY;
uniform float iTilt;
uniform float iSaturation;
uniform float iBlend;
uniform float iFalloff;
uniform float iOpacity;

float rayStrength(vec2 raySource, vec2 rayRefDirection, vec2 coord, float seedA, float seedB, float speed) {
  vec2 sourceToCoord = coord - raySource;
  float cosAngle = dot(normalize(sourceToCoord), rayRefDirection);

  float wave = clamp(
    (0.45 + 0.15 * sin(cosAngle * seedA + iTime * speed)) +
    (0.30 + 0.20 * cos(-cosAngle * seedB + iTime * speed)),
    0.0,
    1.0
  );

  return pow(wave, 2.2) * clamp((iResolution.x - length(sourceToCoord)) / iResolution.x, 0.5, 1.0);
}

void main() {
  vec2 fragCoord = gl_FragCoord.xy;
  if (iFlipX > 0.5) fragCoord.x = iResolution.x - fragCoord.x;
  if (iFlipY > 0.5) fragCoord.y = iResolution.y - fragCoord.y;

  vec2 coord = vec2(fragCoord.x, iResolution.y - fragCoord.y);
  vec2 rayPos = vec2(iResolution.x * 0.96, -0.08 * iResolution.y);

  float tiltRad = iTilt * 3.14159265 / 180.0;
  float cs = cos(tiltRad);
  float sn = sin(tiltRad);
  vec2 relativeCoord = coord - rayPos;
  vec2 tiltedCoord = vec2(
    relativeCoord.x * cs - relativeCoord.y * sn,
    relativeCoord.x * sn + relativeCoord.y * cs
  ) + rayPos;

  float halfSpread = iSpread * 0.275;
  vec2 rayRefDir1 = normalize(vec2(cos(0.785398 + halfSpread), sin(0.785398 + halfSpread)));
  vec2 rayRefDir2 = normalize(vec2(cos(0.785398 - halfSpread), sin(0.785398 - halfSpread)));

  vec4 rays1 = vec4(iRayColor1, 1.0) * rayStrength(rayPos, rayRefDir1, tiltedCoord, 36.2214, 21.11349, iSpeed);
  vec4 rays2 = vec4(iRayColor2, 1.0) * rayStrength(rayPos, rayRefDir2, tiltedCoord, 22.3991, 18.0234, iSpeed * 0.2);
  vec4 color = rays1 * (1.0 - iBlend) * 0.9 + rays2 * iBlend * 0.9;

  float distanceToLight = length(fragCoord.xy - vec2(rayPos.x, iResolution.y - rayPos.y)) / iResolution.y;
  float brightness = iIntensity * 0.4 / pow(max(distanceToLight, 0.001), iFalloff);
  color.rgb *= brightness;

  float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
  color.rgb = mix(vec3(gray), color.rgb, iSaturation);
  color.a = max(color.r, max(color.g, color.b)) * iOpacity;

  gl_FragColor = color;
}`

export default function SideRays({
  speed = 1,
  rayColor1 = '#a4b59d',
  rayColor2 = '#f1eed5',
  intensity = 1,
  spread = 1,
  origin = 'top-right',
  tilt = 0,
  saturation = 1,
  blend = .78,
  falloff = 2,
  opacity = 1,
  className = '',
}) {
  const containerRef = useRef(null)
  const uniformsRef = useRef(null)
  const animationFrameRef = useRef(null)
  const settingsRef = useRef(null)
  const reducedMotion = useReducedMotion()

  settingsRef.current = { speed, rayColor1, rayColor2, intensity, spread, origin, tilt, saturation, blend, falloff, opacity }

  useEffect(() => {
    const uniforms = uniformsRef.current
    if (!uniforms) return

    const [flipX, flipY] = originToFlip(origin)
    uniforms.iSpeed.value = speed
    uniforms.iRayColor1.value = hexToRgb(rayColor1)
    uniforms.iRayColor2.value = hexToRgb(rayColor2)
    uniforms.iIntensity.value = intensity
    uniforms.iSpread.value = spread
    uniforms.iFlipX.value = flipX
    uniforms.iFlipY.value = flipY
    uniforms.iTilt.value = tilt
    uniforms.iSaturation.value = saturation
    uniforms.iBlend.value = blend
    uniforms.iFalloff.value = falloff
    uniforms.iOpacity.value = opacity
  }, [speed, rayColor1, rayColor2, intensity, spread, origin, tilt, saturation, blend, falloff, opacity])

  useEffect(() => {
    const container = containerRef.current
    if (!container || reducedMotion) return undefined

    let disposed = false
    let visible = false
    let renderer = null
    let mesh = null
    let canvas = null
    let resizeObserver = null
    let intersectionObserver = null
    let resizeFrame = null
    let lastRenderedAt = 0
    let elapsedTime = 0
    let renderedWidth = 0
    let renderedHeight = 0
    let renderedPixelRatio = 0

    const stop = () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }

      container.dataset.rendering = 'paused'
    }

    const disposeRenderer = ({ loseContext = false, clearCanvas = false } = {}) => {
      const currentRenderer = renderer
      const currentMesh = mesh
      const currentCanvas = canvas

      mesh = null
      renderer = null
      canvas = null
      uniformsRef.current = null
      renderedWidth = 0
      renderedHeight = 0
      renderedPixelRatio = 0

      try {
        currentCanvas?.removeEventListener('webglcontextlost', handleContextLost)
        currentMesh?.geometry?.remove()
        currentMesh?.program?.remove()
      } catch {
        // A lost context has already released these GPU resources.
      }

      if (loseContext) {
        try {
          currentRenderer?.gl?.getExtension('WEBGL_lose_context')?.loseContext()
        } catch {
          // Releasing the canvas is still enough for browsers without this extension.
        }
      }

      if (clearCanvas && currentCanvas?.parentNode === container) currentCanvas.remove()
    }

    const draw = (time = performance.now()) => {
      if (disposed || !renderer || !mesh || !uniformsRef.current) return

      if (lastRenderedAt) {
        // Avoid a visible time jump after a tab has been in the background for a while.
        elapsedTime += Math.min(time - lastRenderedAt, TARGET_FRAME_INTERVAL * 2) * .001
      }

      lastRenderedAt = time
      uniformsRef.current.iTime.value = elapsedTime
      renderer.render({ scene: mesh, update: false, sort: false, frustumCull: false })
    }

    const render = (time = 0) => {
      if (disposed || !visible || document.hidden || !renderer) {
        animationFrameRef.current = null
        return
      }

      if (!lastRenderedAt || time - lastRenderedAt >= TARGET_FRAME_INTERVAL) draw(time)
      if (disposed || !visible || document.hidden || !renderer) {
        animationFrameRef.current = null
        return
      }
      animationFrameRef.current = requestAnimationFrame(render)
    }

    const resize = () => {
      if (!renderer || !container || !uniformsRef.current) return
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return

      const pixelRatio = getRenderPixelRatio(width, height)
      if (width === renderedWidth && height === renderedHeight && pixelRatio === renderedPixelRatio) return

      renderedWidth = width
      renderedHeight = height
      renderedPixelRatio = pixelRatio
      renderer.dpr = pixelRatio
      renderer.setSize(width, height)
      uniformsRef.current.iResolution.value = [
        Math.round(width * renderer.dpr),
        Math.round(height * renderer.dpr),
      ]
      if (visible && !document.hidden) draw()
    }

    const scheduleResize = () => {
      if (resizeFrame !== null || disposed) return
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null
        resize()
      })
    }

    const handleContextLost = () => {
      if (disposed) return
      stop()
      disposeRenderer({ clearCanvas: true })
      container.dataset.webgl = 'fallback'
    }

    const initialize = () => {
      if (renderer || disposed || !container) return

      try {
        const nextRenderer = new Renderer({
          dpr: 1,
          alpha: true,
          depth: false,
          antialias: false,
          powerPreference: 'low-power',
        })
        const gl = nextRenderer.gl
        const nextCanvas = gl.canvas
        nextCanvas.setAttribute('aria-hidden', 'true')
        nextCanvas.addEventListener('webglcontextlost', handleContextLost, false)

        renderer = nextRenderer
        canvas = nextCanvas

        const current = settingsRef.current
        const [flipX, flipY] = originToFlip(current.origin)
        const uniforms = {
          iTime: { value: 0 },
          iResolution: { value: [1, 1] },
          iSpeed: { value: current.speed },
          iRayColor1: { value: hexToRgb(current.rayColor1) },
          iRayColor2: { value: hexToRgb(current.rayColor2) },
          iIntensity: { value: current.intensity },
          iSpread: { value: current.spread },
          iFlipX: { value: flipX },
          iFlipY: { value: flipY },
          iTilt: { value: current.tilt },
          iSaturation: { value: current.saturation },
          iBlend: { value: current.blend },
          iFalloff: { value: current.falloff },
          iOpacity: { value: current.opacity },
        }

        const nextMesh = new Mesh(gl, {
          geometry: new Triangle(gl),
          program: new Program(gl, {
            vertex: vertexShader,
            fragment: fragmentShader,
            uniforms,
            depthTest: false,
            depthWrite: false,
            cullFace: false,
          }),
        })

        mesh = nextMesh
        uniformsRef.current = uniforms
        container.replaceChildren(nextCanvas)
        container.dataset.webgl = 'ready'

        if ('ResizeObserver' in window) {
          resizeObserver = new ResizeObserver(scheduleResize)
          resizeObserver.observe(container)
        }

        window.addEventListener('resize', scheduleResize, { passive: true })
        scheduleResize()
      } catch {
        disposeRenderer({ loseContext: true, clearCanvas: true })
        container.dataset.webgl = 'fallback'
      }
    }

    const updateVisibility = (isVisible) => {
      visible = isVisible
      if (!visible) {
        stop()
        return
      }

      initialize()
      if (!renderer || document.hidden || animationFrameRef.current !== null) return

      lastRenderedAt = 0
      container.dataset.rendering = 'active'
      animationFrameRef.current = requestAnimationFrame(render)
    }

    const updatePageVisibility = () => {
      if (document.hidden) {
        stop()
      } else if (visible && renderer && animationFrameRef.current === null) {
        lastRenderedAt = 0
        container.dataset.rendering = 'active'
        animationFrameRef.current = requestAnimationFrame(render)
      }
    }

    if ('IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(([entry]) => updateVisibility(entry.isIntersecting), { threshold: .05 })
      intersectionObserver.observe(container)
    } else {
      updateVisibility(true)
    }

    document.addEventListener('visibilitychange', updatePageVisibility)

    return () => {
      disposed = true
      stop()
      document.removeEventListener('visibilitychange', updatePageVisibility)
      window.removeEventListener('resize', scheduleResize)
      intersectionObserver?.disconnect()
      resizeObserver?.disconnect()
      if (resizeFrame !== null) cancelAnimationFrame(resizeFrame)
      canvas?.removeEventListener('webglcontextlost', handleContextLost)
      disposeRenderer({ loseContext: true, clearCanvas: true })
      container.dataset.webgl = 'fallback'
    }
  }, [reducedMotion])

  return <div ref={containerRef} className={`side-rays-container ${className}`.trim()} data-rendering="paused" data-webgl="pending" aria-hidden="true" />
}
