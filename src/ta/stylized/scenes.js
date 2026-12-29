import {
  AdditiveBlending,
  BackSide,
  Color,
  ConeGeometry,
  DirectionalLight,
  DoubleSide,
  GLSL3,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PointLight,
  ShaderMaterial,
  SphereGeometry,
  SpotLight,
  Vector3,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const BASE = import.meta.env.BASE_URL
const gltfLoader = new GLTFLoader()

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createSkyDome({ top, mid, horizon, bottom, sunDir, sunColor, cloudColor, moonMode }) {
  const geo = new SphereGeometry(80, 48, 32)
  const mat = new ShaderMaterial({
    glslVersion: GLSL3,
    side: BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new Color(top) },
      uMid: { value: new Color(mid) },
      uHorizon: { value: new Color(horizon) },
      uBottom: { value: new Color(bottom) },
      uSunDir: { value: new Vector3(...sunDir).normalize() },
      uSunColor: { value: new Color(sunColor) },
      uCloudColor: { value: new Color(cloudColor) },
      uMoonMode: { value: moonMode ? 1.0 : 0.0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      out vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vWorldDir;
      out vec4 fragColor;
      uniform vec3 uTop, uMid, uHorizon, uBottom, uSunDir, uSunColor, uCloudColor;
      uniform float uMoonMode, uTime;

      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.02 + vec2(9.2, 13.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;
        vec3 sky = mix(uBottom, uHorizon, smoothstep(-0.28, 0.04, h));
        sky = mix(sky, uMid, smoothstep(0.03, 0.34, h));
        sky = mix(sky, uTop, smoothstep(0.26, 0.80, h));

        vec2 cloudUv = dir.xz / (abs(dir.y) + 0.44) * 1.05 + vec2(uTime * 0.01, -uTime * 0.004);
        float c1 = fbm(cloudUv * 1.1);
        float c2 = fbm(cloudUv * 2.1 + vec2(3.4, 7.1));
        float cloud = smoothstep(0.46, 0.78, c1 * 0.7 + c2 * 0.3) * smoothstep(0.0, 0.18, h) * (1.0 - smoothstep(0.52, 0.86, h));
        sky = mix(sky, uCloudColor, cloud * 0.54);

        float sDot = max(dot(dir, uSunDir), 0.0);
        sky += uSunColor * pow(sDot, 5.5) * 0.42;
        sky += uSunColor * pow(sDot, 32.0) * 0.58;
        if (uMoonMode > 0.5) {
          float disc = smoothstep(0.991, 0.993, sDot);
          float craters = fbm(dir.xy * 18.0);
          sky = mix(sky, uSunColor * (1.42 - craters * 0.14), disc);
        }

        fragColor = vec4(sky, 1.0);
      }
    `,
  })
  const mesh = new Mesh(geo, mat)
  mesh.userData.isSky = true
  mesh.renderOrder = -10
  return { mesh, material: mat }
}

// Soft volumetric god-ray cone (excluded from Normal & Depth writes so it blends like pure atmospheric light!)
function createVolumetricShaft(topR, botR, height, colorHex, opacity = 0.24) {
  const geo = new ConeGeometry(botR, height, 28, 1, true)
  // Taper top smoothly into a light beam frustum
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) {
      const ang = Math.atan2(pos.getZ(i), pos.getX(i))
      pos.setX(i, Math.cos(ang) * topR)
      pos.setZ(i, Math.sin(ang) * topR)
    }
  }
  geo.computeVertexNormals()
  const mat = new ShaderMaterial({
    glslVersion: GLSL3,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    uniforms: {
      uColor: { value: new Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      out vec3 vNormalView;
      out vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec2 vUv;
      in vec3 vNormalView;
      in vec3 vViewDir;
      out vec4 fragColor;
      uniform vec3 uColor;
      uniform float uOpacity, uTime;
      void main() {
        float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.75);
        float verticalFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float shimmer = 0.88 + 0.12 * sin(vUv.x * 18.85 + uTime * 0.7);
        float alpha = fresnel * verticalFade * shimmer * uOpacity;
        fragColor = vec4(uColor * alpha, alpha);
      }
    `,
  })
  const mesh = new Mesh(geo, mat)
  mesh.userData.isSky = true
  mesh.renderOrder = 8
  return { mesh, material: mat, geometry: geo }
}

// Stylized coastal twilight ocean plane for Observatory scene
function createCoastalOcean() {
  const geo = new PlaneGeometry(180, 180, 1, 1)
  const mat = new ShaderMaterial({
    glslVersion: GLSL3,
    uniforms: {
      uTime: { value: 0 },
      uNearCol: { value: new Color('#142a42') },
      uFarCol: { value: new Color('#3c3e66') },
      uHorizonGlow: { value: new Color('#e39062') },
      uSpecGlow: { value: new Color('#ffbe78') },
    },
    vertexShader: /* glsl */ `
      out vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vWorldPos;
      out vec4 fragColor;
      uniform float uTime;
      uniform vec3 uNearCol, uFarCol, uHorizonGlow, uSpecGlow;
      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(p);
        float swell = sin(p.x * 0.95 + p.y * 0.55 + uTime * 1.1) * 0.5
                    + cos(p.y * 1.45 - p.x * 0.4 - uTime * 0.85) * 0.35
                    + sin((p.x - p.y) * 2.8 + uTime * 1.6) * 0.15;

        vec3 col = mix(uNearCol, uFarCol, smoothstep(7.0, 44.0, dist));
        col = mix(col, uHorizonGlow * 0.84, smoothstep(18.0, 68.0, dist));

        // Sunset coastal reflection path
        float track = exp(-abs(p.x + p.y * 0.35 + 1.5) * 0.12) * smoothstep(4.5, 24.0, dist);
        col += uSpecGlow * track * (0.20 + 0.34 * smoothstep(0.15, 0.72, swell));

        // Coastal sea-foam surge rings hugging the basalt cliff base
        float cliffFoam = smoothstep(5.2, 3.6, dist) * smoothstep(2.4, 3.5, dist);
        float foamCrest = smoothstep(0.18, 0.68, swell + 0.25);
        col = mix(col, vec3(0.74, 0.90, 0.94), cliffFoam * foamCrest * 0.55);

        fragColor = vec4(col, 1.0);
      }
    `,
  })
  const mesh = new Mesh(geo, mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = -0.35
  return { mesh, material: mat, geometry: geo }
}

async function loadBlenderGlb(filename, signal) {
  const url = `${BASE}models/stylized/${filename}`
  const resp = await fetch(url, { signal })
  if (!resp.ok) throw new Error(`Failed to load ${url} (${resp.status})`)
  const buf = await resp.arrayBuffer()
  if (signal?.aborted) return null
  const gltf = await gltfLoader.parseAsync(buf, '')
  if (signal?.aborted) return null
  return gltf.scene
}

function configureShadowsAndMaterials(sceneRoot) {
  const disposables = []
  sceneRoot.traverse((obj) => {
    if (!obj.isMesh) return
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    let isEmissive = false
    for (const m of mats) {
      if (!m) continue
      if (m.emissive && m.emissiveIntensity > 0.5 && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.2) {
        isEmissive = true
      }
      // Make sure Blender baked Vertex AO (COLOR_0) modulates base PBR cleanly
      if (obj.geometry?.attributes?.color && m.vertexColors !== undefined) {
        m.vertexColors = true
        m.needsUpdate = true
      }
      disposables.push(m)
    }
    disposables.push(obj.geometry)
    obj.castShadow = !isEmissive
    obj.receiveShadow = !isEmissive
  })
  return disposables
}

function createFloatingMotes(count, bounds, colorHex, seed) {
  const geo = new SphereGeometry(0.032, 6, 5)
  const mat = new MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: AdditiveBlending,
  })
  const group = new Group()
  const items = []
  const rand = mulberry32(seed)
  for (let i = 0; i < count; i++) {
    const m = new Mesh(geo, mat)
    const x = bounds.cx + (rand() - 0.5) * bounds.rx * 2
    const y = bounds.cy + (rand() - 0.5) * bounds.ry * 2
    const z = bounds.cz + (rand() - 0.5) * bounds.rz * 2
    m.position.set(x, y, z)
    m.userData.isSky = true
    group.add(m)
    items.push({ mesh: m, x, y, z, speed: 0.25 + rand() * 0.5, phase: rand() * 6.28 })
  }
  return {
    group,
    update(t) {
      for (const it of items) {
        it.mesh.position.set(
          it.x + Math.sin(t * it.speed * 0.7 + it.phase) * 0.22,
          it.y + Math.sin(t * it.speed + it.phase) * 0.35,
          it.z + Math.cos(t * it.speed * 0.6 + it.phase) * 0.22
        )
      }
    },
    dispose() {
      geo.dispose()
      mat.dispose()
    },
  }
}

// ============================================================================
// SCENE 01: 日暮圣穹 · Sunken Gothic Sanctuary (cathedral.glb)
// ============================================================================
export async function buildCathedralScene(signal) {
  const glbRoot = await loadBlenderGlb('cathedral.glb', signal)
  if (!glbRoot) return null

  const root = new Group()
  const disposables = configureShadowsAndMaterials(glbRoot)
  // Rotate PI so the stained-glass Rose Window sits in the dramatic rear apse (-Z)
  glbRoot.rotation.y = Math.PI
  root.add(glbRoot)

  const sky = createSkyDome({
    top: '#0c1330',
    mid: '#2c2954',
    horizon: '#df8552',
    bottom: '#121526',
    sunDir: [-0.28, 0.38, -0.88],
    sunColor: '#ffd48c',
    cloudColor: '#e89d72',
    moonMode: false,
  })
  root.add(sky.mesh)
  disposables.push(sky.mesh.geometry, sky.material)

  // Cinema Cathedral Chiaroscuro Lighting + 2048 Soft Key Shadow
  const hemi = new HemisphereLight('#6b85cf', '#1f162b', 0.95)
  const key = new DirectionalLight('#ffba6b', 3.4)
  key.position.set(7.5, 11.5, -9.0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.near = 1
  key.shadow.camera.far = 32
  key.shadow.camera.left = -9
  key.shadow.camera.right = 9
  key.shadow.camera.top = 10
  key.shadow.camera.bottom = -4
  key.shadow.bias = -0.0005
  key.shadow.normalBias = 0.03

  const coolFill = new DirectionalLight('#4a9cff', 1.55)
  coolFill.position.set(-8.0, 5.5, 6.5)

  const roseLight = new SpotLight('#ff9e44', 32, 18, Math.PI * 0.34, 0.65, 1.3)
  roseLight.position.set(0.0, 5.1, -5.2)
  roseLight.target.position.set(0.2, 0.4, 1.5)

  const altarLight = new PointLight('#ff9634', 18, 10, 1.45)
  altarLight.position.set(0.0, 2.85, -3.45)

  const chandLight = new PointLight('#ffad4d', 14, 11, 1.5)
  chandLight.position.set(0.0, 4.95, 0.35)

  root.add(hemi, key, coolFill, roseLight, roseLight.target, altarLight, chandLight)

  // Volumetric God-Ray Shafts pouring from the Rose Window & ruptured vault onto the Altar!
  const shaft1 = createVolumetricShaft(1.25, 2.65, 9.2, '#ffb862', 0.24)
  shaft1.mesh.position.set(0.2, 3.35, -1.65)
  shaft1.mesh.rotation.set(0.68, 0.0, -0.14)

  const shaft2 = createVolumetricShaft(0.85, 2.1, 8.4, '#6aaeff', 0.13)
  shaft2.mesh.position.set(-1.35, 3.85, 0.45)
  shaft2.mesh.rotation.set(0.35, 0.0, -0.58)

  root.add(shaft1.mesh, shaft2.mesh)
  disposables.push(shaft1.geometry, shaft1.material, shaft2.geometry, shaft2.material)

  // Drifting golden incense dust motes suspended in the light shafts
  const motes = createFloatingMotes(36, { cx: 0, cy: 3.1, cz: -1.0, rx: 3.4, ry: 2.6, rz: 4.5 }, '#ffdf9e', 501)
  root.add(motes.group)

  const animRelic = glbRoot.getObjectByName('Anim_Relic')
  const animChandelier = glbRoot.getObjectByName('Anim_Chandelier')
  const relicBaseY = animRelic ? animRelic.position.y : 2.75

  return {
    root,
    update(t) {
      sky.material.uniforms.uTime.value = t
      shaft1.material.uniforms.uTime.value = t
      shaft2.material.uniforms.uTime.value = t
      motes.update(t)
      altarLight.intensity = 17.5 + Math.sin(t * 3.4) * 1.8
      chandLight.intensity = 13.5 + Math.cos(t * 2.9) * 1.2
      if (animRelic) {
        animRelic.position.y = relicBaseY + Math.sin(t * 1.45) * 0.14
        animRelic.rotation.y = t * 0.55
      }
      if (animChandelier) {
        animChandelier.rotation.z = Math.sin(t * 0.85) * 0.045
        animChandelier.rotation.x = Math.cos(t * 0.72) * 0.03
      }
    },
    dispose() {
      motes.dispose()
      for (const d of disposables) d?.dispose?.()
    },
  }
}

// ============================================================================
// SCENE 02: 潮汐观星台 · Brutalist Coastal Observatory (observatory.glb)
// ============================================================================
export async function buildObservatoryScene(signal) {
  const glbRoot = await loadBlenderGlb('observatory.glb', signal)
  if (!glbRoot) return null

  const root = new Group()
  const disposables = configureShadowsAndMaterials(glbRoot)
  root.add(glbRoot)

  const sky = createSkyDome({
    top: '#111d40',
    mid: '#3b4273',
    horizon: '#eb9660',
    bottom: '#1c2944',
    sunDir: [-0.48, 0.28, -0.83],
    sunColor: '#ffe4a8',
    cloudColor: '#f5b082',
    moonMode: true,
  })
  root.add(sky.mesh)
  disposables.push(sky.mesh.geometry, sky.material)

  const ocean = createCoastalOcean()
  root.add(ocean.mesh)
  disposables.push(ocean.geometry, ocean.material)

  // Sweeping Coastal Golden-Hour Architectural Lighting + Soft Cast Shadows
  const hemi = new HemisphereLight('#7698e0', '#23203d', 1.15)
  const key = new DirectionalLight('#ffbc72', 3.25)
  key.position.set(11, 13, 8)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.near = 2
  key.shadow.camera.far = 36
  key.shadow.camera.left = -9
  key.shadow.camera.right = 9
  key.shadow.camera.top = 9
  key.shadow.camera.bottom = -5
  key.shadow.bias = -0.0005
  key.shadow.normalBias = 0.03

  const seaRim = new DirectionalLight('#5ccdff', 1.95)
  seaRim.position.set(-10, 6, -9)

  const loungeLight = new PointLight('#ff9e42', 14, 10, 1.5)
  loungeLight.position.set(0.8, 2.0, 1.4)

  const lensLight = new PointLight('#5ee4ff', 8, 6.5, 1.6)
  lensLight.position.set(1.6, 6.2, 1.8)

  root.add(hemi, key, seaRim, loungeLight, lensLight)

  // Subtle celestial starlight beam emerging out from the brass telescope aperture!
  const beam = createVolumetricShaft(0.32, 1.45, 7.2, '#7ce6ff', 0.16)
  beam.mesh.position.set(2.55, 7.25, 2.25)
  beam.mesh.rotation.set(0.45, 0.0, -0.62)
  root.add(beam.mesh)
  disposables.push(beam.geometry, beam.material)

  const animDome = glbRoot.getObjectByName('Anim_Dome')
  const animBeacon = glbRoot.getObjectByName('Anim_Beacon')
  const domeBaseRotY = animDome ? animDome.rotation.y : 0

  return {
    root,
    update(t) {
      sky.material.uniforms.uTime.value = t
      ocean.material.uniforms.uTime.value = t
      beam.material.uniforms.uTime.value = t
      if (animDome) {
        animDome.rotation.y = domeBaseRotY + Math.sin(t * 0.25) * 0.12
      }
      if (animBeacon) {
        for (const ch of animBeacon.children) {
          if (ch.name.startsWith('BeaconRing_0')) ch.rotation.z = t * 0.65
          if (ch.name.startsWith('BeaconRing_1')) ch.rotation.x = -0.65 + t * 0.85
        }
      }
    },
    dispose() {
      for (const d of disposables) d?.dispose?.()
    },
  }
}

// ============================================================================
// SCENE 03: 金缮断像 · Kintsugi Marble Bust & Botanical Crown (kintsugi.glb)
// ============================================================================
export async function buildKintsugiScene(signal) {
  const glbRoot = await loadBlenderGlb('kintsugi.glb', signal)
  if (!glbRoot) return null

  const root = new Group()
  const disposables = configureShadowsAndMaterials(glbRoot)
  // Rotate PI so the sculpted classical face looks forward (+Z) and the gold halo & obsidian stele sit behind!
  glbRoot.rotation.y = Math.PI
  root.add(glbRoot)

  const sky = createSkyDome({
    top: '#0c0e1e',
    mid: '#231e3c',
    horizon: '#684556',
    bottom: '#0b0c16',
    sunDir: [0.32, 0.22, -0.92],
    sunColor: '#ffbe72',
    cloudColor: '#7d5066',
    moonMode: false,
  })
  root.add(sky.mesh)
  disposables.push(sky.mesh.geometry, sky.material)

  // Museum Chiaroscuro Rembrandt Portrait Lighting + Soft Key Shadow
  const hemi = new HemisphereLight('#768fd6', '#21152b', 0.95)
  const key = new DirectionalLight('#ffcb86', 3.25)
  key.position.set(5.5, 7.5, 5.2)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.near = 1
  key.shadow.camera.far = 22
  key.shadow.camera.left = -4.5
  key.shadow.camera.right = 4.5
  key.shadow.camera.top = 5.5
  key.shadow.camera.bottom = -1.5
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02

  const cyanRim = new DirectionalLight('#5ad4ff', 2.45)
  cyanRim.position.set(-5.8, 4.6, -4.5)

  const roseFill = new DirectionalLight('#eb638b', 1.45)
  roseFill.position.set(-4.2, 1.5, 4.5)

  const goldGlow = new PointLight('#ffa83b', 9.5, 6.5, 1.6)
  goldGlow.position.set(0.35, 2.75, 0.85)

  root.add(hemi, key, cyanRim, roseFill, goldGlow)

  const motes = createFloatingMotes(26, { cx: 0, cy: 2.35, cz: 0, rx: 2.1, ry: 1.6, rz: 1.8 }, '#ffe099', 707)
  root.add(motes.group)

  const animShards = glbRoot.getObjectByName('Anim_Shards')
  const animHalo = glbRoot.getObjectByName('Anim_Halo')
  const shardsBaseY = animShards ? animShards.position.y : 2.75

  return {
    root,
    update(t) {
      sky.material.uniforms.uTime.value = t
      motes.update(t)
      if (animShards) {
        animShards.position.y = shardsBaseY + Math.sin(t * 1.15) * 0.09
        animShards.rotation.y = Math.sin(t * 0.42) * 0.08
      }
      if (animHalo) {
        animHalo.rotation.z = Math.sin(t * 0.35) * 0.06
        animHalo.rotation.y = Math.cos(t * 0.28) * 0.07
      }
    },
    dispose() {
      motes.dispose()
      for (const d of disposables) d?.dispose?.()
    },
  }
}
