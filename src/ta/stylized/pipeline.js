import {
  Color,
  DepthFormat,
  DepthTexture,
  GLSL3,
  HalfFloatType,
  LinearFilter,
  Mesh,
  MeshNormalMaterial,
  NearestFilter,
  NoToneMapping,
  OrthographicCamera,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  UnsignedIntType,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { SCENES, STYLES } from './presets'
import {
  FULLSCREEN_VERT,
  STRUCTURE_TENSOR_FRAG,
  STYLIZED_COMPOSITE_FRAG,
  TENSOR_BLUR_H_FRAG,
  TENSOR_BLUR_V_FRAG,
} from './shaders'
import { buildCathedralScene, buildKintsugiScene, buildObservatoryScene } from './scenes'

function createTarget(w, h, type, withDepth = false) {
  const rt = new WebGLRenderTarget(w, h, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    format: RGBAFormat,
    type,
    depthBuffer: withDepth,
    stencilBuffer: false,
  })
  if (withDepth) {
    const dt = new DepthTexture(w, h)
    dt.format = DepthFormat
    dt.type = UnsignedIntType
    dt.minFilter = NearestFilter
    dt.magFilter = NearestFilter
    rt.depthTexture = dt
  }
  return rt
}

export function createStylizedEngine(canvas, { onSceneReady, onFps } = {}) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true, // Enables crisp instant 2K PNG export from canvas!
  })
  if (!gl) throw new Error('WebGL 2 unavailable')

  // Request float/half-float render target support for HDR color & exact Structure Tensor gradients
  const hasFloatRT = Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  const hdrType = hasFloatRT ? HalfFloatType : UnsignedByteType

  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: false, alpha: false })
  renderer.toneMapping = NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setClearColor(new Color('#0c0e18'), 1)

  const worldScene = new Scene()
  const camera = new PerspectiveCamera(37, 16 / 9, 0.25, 95)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enablePan = false
  controls.minDistance = 2.6
  controls.maxDistance = 18.5
  controls.maxPolarAngle = Math.PI * 0.49

  // Fullscreen triangle/quad post-processing stage
  const postScene = new Scene()
  const postCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadGeo = new PlaneGeometry(2, 2)

  // Override material for Pass 2 (View-Space Normal G-Buffer; supports SkinnedMesh natively!)
  const normalOverride = new MeshNormalMaterial()
  const normalClearColor = new Color(0.5, 0.5, 1.0)

  let rtWidth = 960
  let rtHeight = 540
  let sceneRT = createTarget(rtWidth, rtHeight, hdrType, true)
  let normalRT = createTarget(rtWidth, rtHeight, UnsignedByteType, true)
  let tensorRT = createTarget(rtWidth, rtHeight, hdrType, false)
  let tensorBlurHRT = createTarget(rtWidth, rtHeight, hdrType, false)
  let tensorBlurVRT = createTarget(rtWidth, rtHeight, hdrType, false)

  const texelSize = new Vector2(1 / rtWidth, 1 / rtHeight)
  const resolution = new Vector2(rtWidth, rtHeight)

  const tensorMat = new ShaderMaterial({
    glslVersion: GLSL3,
    depthTest: false,
    depthWrite: false,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: STRUCTURE_TENSOR_FRAG,
    uniforms: {
      tColor: { value: sceneRT.texture },
      tNormal: { value: normalRT.texture },
      tDepth: { value: sceneRT.depthTexture },
      uTexelSize: { value: texelSize },
      uCameraNear: { value: camera.near },
      uCameraFar: { value: camera.far },
    },
  })

  const blurHMat = new ShaderMaterial({
    glslVersion: GLSL3,
    depthTest: false,
    depthWrite: false,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: TENSOR_BLUR_H_FRAG,
    uniforms: {
      tInput: { value: tensorRT.texture },
      uTexelSize: { value: texelSize },
    },
  })

  const blurVMat = new ShaderMaterial({
    glslVersion: GLSL3,
    depthTest: false,
    depthWrite: false,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: TENSOR_BLUR_V_FRAG,
    uniforms: {
      tInput: { value: tensorBlurHRT.texture },
      uTexelSize: { value: texelSize },
    },
  })

  const compositeMat = new ShaderMaterial({
    glslVersion: GLSL3,
    depthTest: false,
    depthWrite: false,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: STYLIZED_COMPOSITE_FRAG,
    uniforms: {
      tColor: { value: sceneRT.texture },
      tNormal: { value: normalRT.texture },
      tDepth: { value: sceneRT.depthTexture },
      tTensor: { value: tensorBlurVRT.texture },
      uResolution: { value: resolution },
      uTexelSize: { value: texelSize },
      uCameraNear: { value: camera.near },
      uCameraFar: { value: camera.far },
      uTime: { value: 0 },
      uStyle: { value: 0 },
      uPassMode: { value: 0 },
      uSplit: { value: 0 },
      uParams: { value: new Vector4(8.5, 1.75, 0.76, 0.65) },
    },
  })

  const postQuad = new Mesh(quadGeo, compositeMat)
  postScene.add(postQuad)

  function resizeTargets(w, h) {
    rtWidth = Math.max(64, Math.round(w))
    rtHeight = Math.max(64, Math.round(h))
    renderer.setSize(rtWidth, rtHeight, false)
    camera.aspect = rtWidth / rtHeight
    camera.updateProjectionMatrix()

    for (const rt of [sceneRT, normalRT, tensorRT, tensorBlurHRT, tensorBlurVRT]) {
      rt.depthTexture?.dispose()
      rt.dispose()
    }
    sceneRT = createTarget(rtWidth, rtHeight, hdrType, true)
    normalRT = createTarget(rtWidth, rtHeight, UnsignedByteType, true)
    tensorRT = createTarget(rtWidth, rtHeight, hdrType, false)
    tensorBlurHRT = createTarget(rtWidth, rtHeight, hdrType, false)
    tensorBlurVRT = createTarget(rtWidth, rtHeight, hdrType, false)

    texelSize.set(1 / rtWidth, 1 / rtHeight)
    resolution.set(rtWidth, rtHeight)
    tensorMat.uniforms.tColor.value = sceneRT.texture
    tensorMat.uniforms.tNormal.value = normalRT.texture
    tensorMat.uniforms.tDepth.value = sceneRT.depthTexture
    blurHMat.uniforms.tInput.value = tensorRT.texture
    blurVMat.uniforms.tInput.value = tensorBlurHRT.texture
    compositeMat.uniforms.tColor.value = sceneRT.texture
    compositeMat.uniforms.tNormal.value = normalRT.texture
    compositeMat.uniforms.tDepth.value = sceneRT.depthTexture
    compositeMat.uniforms.tTensor.value = tensorBlurVRT.texture
  }

  // Scene registry & async Keeper loader
  const sceneCache = new Map()
  let activeSceneId = null
  let activeSceneObj = null
  let loadController = null

  function setCameraForScene(sceneId) {
    const meta = SCENES.find((s) => s.id === sceneId) || SCENES[0]
    camera.fov = meta.fov
    camera.position.set(...meta.cameraPos)
    camera.updateProjectionMatrix()
    controls.target.set(...meta.target)
    controls.update()
    controls.saveState()
  }

  async function selectScene(sceneId) {
    if (sceneId === activeSceneId && activeSceneObj) return
    loadController?.abort()
    loadController = new AbortController()
    const { signal } = loadController

    if (activeSceneObj) {
      worldScene.remove(activeSceneObj.root)
      activeSceneObj = null
    }
    activeSceneId = sceneId
    setCameraForScene(sceneId)

    if (!sceneCache.has(sceneId)) {
      let built
      if (sceneId === 'cathedral') built = await buildCathedralScene(signal)
      else if (sceneId === 'observatory') built = await buildObservatoryScene(signal)
      else built = await buildKintsugiScene(signal)
      if (!built || signal.aborted) return
      sceneCache.set(sceneId, built)
    }

    if (activeSceneId !== sceneId) return
    activeSceneObj = sceneCache.get(sceneId)
    worldScene.add(activeSceneObj.root)
    activeSceneObj.update(simTime)
    onSceneReady?.(sceneId)
    renderOnce()
  }

  // State
  let playing = true
  let autoOrbit = true
  let steppedFps = false
  let simTime = 1.6
  let visible = false
  let rafId = 0
  let lastPerf = performance.now()
  let fpsFrames = 0
  let fpsTimer = performance.now()

  function toggleSkyVisibility(root, show) {
    root.traverse((obj) => {
      if (obj.userData?.isSky) obj.visible = show
    })
  }

  function renderOnce() {
    if (!activeSceneObj) return
    const effectiveTime = steppedFps ? Math.floor(simTime * 12) / 12 : simTime
    activeSceneObj.update(effectiveTime)
    compositeMat.uniforms.uTime.value = effectiveTime
    tensorMat.uniforms.uCameraNear.value = camera.near
    tensorMat.uniforms.uCameraFar.value = camera.far
    compositeMat.uniforms.uCameraNear.value = camera.near
    compositeMat.uniforms.uCameraFar.value = camera.far

    // Pass 1: HDR Scene Color + Hardware Depth
    renderer.setRenderTarget(sceneRT)
    renderer.setClearColor(0x0c0e18, 1)
    renderer.clear(true, true, false)
    renderer.render(worldScene, camera)

    // Pass 2: View-Space Normal G-Buffer (sky excluded => alpha == 0 sky mask!)
    toggleSkyVisibility(activeSceneObj.root, false)
    worldScene.overrideMaterial = normalOverride
    renderer.setRenderTarget(normalRT)
    renderer.setClearColor(normalClearColor, 0)
    renderer.clear(true, true, false)
    renderer.render(worldScene, camera)
    worldScene.overrideMaterial = null
    toggleSkyVisibility(activeSceneObj.root, true)

    // Pass 3: Structure Tensor + Sobel Normal/Depth Edge Magnitude
    postQuad.material = tensorMat
    renderer.setRenderTarget(tensorRT)
    renderer.render(postScene, postCamera)

    // Pass 4a: Horizontal Gaussian Tensor Blur
    postQuad.material = blurHMat
    renderer.setRenderTarget(tensorBlurHRT)
    renderer.render(postScene, postCamera)

    // Pass 4b: Vertical Gaussian Tensor Blur + Eigen Orientation & Anisotropy
    postQuad.material = blurVMat
    renderer.setRenderTarget(tensorBlurVRT)
    renderer.render(postScene, postCamera)

    // Pass 5: Active Stylized Composite (with Live A/B Wipe & Pass Inspector)
    postQuad.material = compositeMat
    renderer.setRenderTarget(null)
    renderer.render(postScene, postCamera)
  }

  let userDragging = false
  controls.addEventListener('start', () => { userDragging = true })
  controls.addEventListener('end', () => { userDragging = false })
  controls.addEventListener('change', () => { if (!playing) renderOnce() })

  function tick(now) {
    if (!visible || document.hidden) {
      rafId = 0
      return
    }
    const dt = Math.min((now - lastPerf) / 1000, 0.05)
    lastPerf = now

    if (playing) {
      simTime += dt
      if (autoOrbit && !userDragging) {
        const orbitRate = steppedFps ? 0.14 : 0.16
        const angle = (steppedFps ? (Math.floor(simTime * 12) / 12 - Math.floor((simTime - dt) * 12) / 12) : dt) * orbitRate
        if (Math.abs(angle) > 0) {
          camera.position.sub(controls.target).applyAxisAngle(camera.up, angle).add(controls.target)
        }
      }
    }
    controls.update()
    renderOnce()

    fpsFrames++
    if (now - fpsTimer >= 600) {
      onFps?.(Math.round((fpsFrames * 1000) / (now - fpsTimer)))
      fpsFrames = 0
      fpsTimer = now
    }
    rafId = requestAnimationFrame(tick)
  }

  function syncLoop() {
    if (visible && !document.hidden) {
      if (!rafId) {
        lastPerf = performance.now()
        fpsFrames = 0
        fpsTimer = lastPerf
        rafId = requestAnimationFrame(tick)
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (visible) renderOnce()
      syncLoop()
    },
    { rootMargin: '220px' }
  )
  observer.observe(canvas)

  const resizer = new ResizeObserver(() => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    // Cap internal render resolution smartly for silky 60fps Kuwahara while staying razor sharp
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35)
    const maxW = 1440
    const scale = Math.min(dpr, maxW / w)
    resizeTargets(w * scale, h * scale)
    renderOnce()
  })
  resizer.observe(canvas)

  const onVis = () => syncLoop()
  document.addEventListener('visibilitychange', onVis)

  // Initial default scene load
  selectScene('cathedral')

  // Render an exact high-res PNG (default 2560x1440 2K) without disturbing live preview size!
  function captureHighRes({ width = 2560, height = 1440, split = null, passMode = null, time = null } = {}) {
    const prevW = rtWidth
    const prevH = rtHeight
    const prevSplit = compositeMat.uniforms.uSplit.value
    const prevPass = compositeMat.uniforms.uPassMode.value
    const prevTime = simTime

    if (split !== null) compositeMat.uniforms.uSplit.value = split
    if (passMode !== null) compositeMat.uniforms.uPassMode.value = passMode
    if (time !== null) simTime = time

    resizeTargets(width, height)
    renderOnce()
    const dataUrl = canvas.toDataURL('image/png')

    compositeMat.uniforms.uSplit.value = prevSplit
    compositeMat.uniforms.uPassMode.value = prevPass
    simTime = prevTime
    resizeTargets(prevW, prevH)
    renderOnce()
    return dataUrl
  }

  return {
    selectScene,
    updateState({ styleIndex, passIndex, split, params, isPlaying, isAutoOrbit, isSteppedFps }) {
      if (styleIndex !== undefined) compositeMat.uniforms.uStyle.value = styleIndex
      if (passIndex !== undefined) compositeMat.uniforms.uPassMode.value = passIndex
      if (split !== undefined) compositeMat.uniforms.uSplit.value = split
      if (params) compositeMat.uniforms.uParams.value.set(params.p1, params.p2, params.p3, params.p4)
      if (isPlaying !== undefined) playing = isPlaying
      if (isAutoOrbit !== undefined) autoOrbit = isAutoOrbit
      if (isSteppedFps !== undefined) steppedFps = isSteppedFps
      renderOnce()
    },
    setCamera(pos, target) {
      camera.position.set(...pos)
      controls.target.set(...target)
      controls.update()
      renderOnce()
    },
    resetCamera() {
      controls.reset()
      renderOnce()
    },
    captureHighRes,
    getSceneId: () => activeSceneId,
    dispose() {
      if (rafId) cancelAnimationFrame(rafId)
      loadController?.abort()
      observer.disconnect()
      resizer.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      controls.dispose()
      for (const s of sceneCache.values()) s.dispose?.()
      sceneCache.clear()
      for (const rt of [sceneRT, normalRT, tensorRT, tensorBlurHRT, tensorBlurVRT]) {
        rt.depthTexture?.dispose()
        rt.dispose()
      }
      quadGeo.dispose()
      normalOverride.dispose()
      tensorMat.dispose()
      blurHMat.dispose()
      blurVMat.dispose()
      compositeMat.dispose()
      renderer.dispose()
    },
  }
}

export { STYLES, SCENES }
