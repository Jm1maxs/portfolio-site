import {
  AnimationMixer, Clock, DirectionalLight, HemisphereLight, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, Scene, SkeletonHelper, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import model from '../media/keeper-preview.glb?url'

export async function startKeeper(canvas, signal) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) throw Error('WebGL 2 unavailable')
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const file = await fetch(model, { signal })
  if (!file.ok) throw Error('Model unavailable')
  const gltf = await loader.parseAsync(await file.arrayBuffer(), '')
  const hero = gltf.scene
  const body = hero.getObjectByProperty('isSkinnedMesh', true)
  const skin = body.material
  const hips = hero.getObjectByName('Hips')
  const originZ = hips.position.z
  function releaseAsset() {
    skin.map?.source.data?.close?.()
    skin.map?.dispose()
    skin.dispose()
    body.geometry.dispose()
    body.skeleton.dispose()
  }
  if (signal.aborted) return releaseAsset()

  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 50)
  const controls = new OrbitControls(camera, canvas)
  camera.position.set(1.75, 1.43, 5)
  controls.target.set(0, .87, 0)
  controls.enablePan = false
  controls.minZoom = .75
  controls.maxZoom = 3
  controls.update()
  controls.saveState()
  scene.add(hero, new HemisphereLight(0xe0edff, 0xd4b2ff, 1.65))
  for (const [color, power, x, y, z] of [[0xffedca, 2.3, 4, 8, 6], [0x9666fc, 3.6, -6, 3, -3], [0xffaa78, 3.5, 5, 3, -6]]) {
    const light = new DirectionalLight(color, power)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const surface = new MeshStandardMaterial({ color: 0x261d3c, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
  const ghost = new MeshBasicMaterial({ color: 0xc8adf7, transparent: true, opacity: .21, depthWrite: false })
  const wire = body.clone()
  wire.material = new MeshBasicMaterial({ color: 0xcebbff, wireframe: true, transparent: true, opacity: .75, depthWrite: false })
  body.parent.add(wire)
  const bones = new SkeletonHelper(hero)
  bones.material.depthTest = false
  bones.material.transparent = true
  bones.renderOrder = 2
  const colors = bones.geometry.getAttribute('color')
  for (let i = 0; i < colors.count; i++) colors.setXYZ(i, 1, i % 2 ? .35 : .84, i % 2 ? .38 : .9)
  scene.add(bones)
  const mixer = new AnimationMixer(hero)
  const clock = new Clock()
  let active = -1, frame = 0, running = false, inView = false
  function draw() {
    // Follow forward root motion without rewriting the original animation tracks.
    hero.position.z = (originZ - hips.position.z) * hero.scale.z
    renderer.render(scene, camera)
  }
  function tick() {
    if (!running || !inView || document.hidden) return
    mixer.update(Math.min(clock.getDelta(), .07))
    draw()
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    clock.start()
    tick()
  }
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync() })
  observer.observe(canvas)
  const size = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.max(1.22, .83 * h / w)
    camera.left = -scale * w / h
    camera.right = -camera.left
    camera.top = scale
    camera.bottom = -scale
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7))
    renderer.setSize(w, h, false)
    draw()
  })
  size.observe(canvas)
  const key = event => {
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!direction && !['+', '=', '-'].includes(event.key)) return
    event.preventDefault()
    if (direction) {
      camera.position.sub(controls.target).applyAxisAngle(camera.up, direction * .22).add(controls.target)
    } else {
      camera.zoom = Math.min(3, Math.max(.75, camera.zoom * (event.key === '-' ? .85 : 1.15)))
      camera.updateProjectionMatrix()
    }
    controls.update()
    draw()
  }
  canvas.addEventListener('keydown', key)
  controls.addEventListener('change', draw)
  document.addEventListener('visibilitychange', sync)
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame)
    size.disconnect()
    observer.disconnect()
    canvas.removeEventListener('keydown', key)
    document.removeEventListener('visibilitychange', sync)
    controls.removeEventListener('change', draw)
    controls.dispose()
    mixer.stopAllAction()
    mixer.uncacheRoot(hero)
    bones.dispose()
    surface.dispose()
    ghost.dispose()
    wire.material.dispose()
    releaseAsset()
    renderer.dispose()
  }, { once: true })
  return {
    reset() { controls.reset(); draw() },
    update({ mode, clip, playing }) {
      body.material = [skin, surface, ghost][mode]
      bones.visible = mode === 2
      wire.visible = mode === 1
      if (active !== clip) {
        active = clip
        mixer.stopAllAction()
        mixer.clipAction(gltf.animations[clip]).reset().play()
        mixer.setTime(.12)
        // The celebration jumps a full metre above the standing pose.
        hero.scale.setScalar(clip === 3 ? .70 : 1)
        hero.position.y = clip === 3 ? -.03 : 0
      }
      running = playing
      draw()
      sync()
    },
  }
}