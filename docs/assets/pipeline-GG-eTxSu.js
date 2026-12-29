import{d as Q,H as le,D as F,e as Fe,P as _,G as Ee,f as Te,g as M,h as z,B as Ge,i as A,V as Ue,j as H,k as We,l as Oe,m as De,b as Ie,n as ke,W as _e,N as He,o as Ve,S as we,p as Ze,a as Ke,O as Ye,q as qe,r as be,s as je,t as Xe,R as $e,L as Se,u as Je,v as Qe,U as et,w as Ce,x as tt,y as ie}from"./OrbitControls-CiS-Rb6u.js";import{S as ze}from"./stylized-lab-Bo2IHU44.js";import{a as St}from"./stylized-lab-Bo2IHU44.js";import"./proxy-D4kTZcD4.js";import"./technical-D3zR6kzG.js";import"./layers-WyY8Xo83.js";import"./sparkles-BUHXFBgc.js";const J=`
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,at=`
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D tColor;
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform vec2 uTexelSize;
uniform float uCameraNear;
uniform float uCameraFar;

float linearizeDepth(float d) {
  float z = d * 2.0 - 1.0;
  float viewZ = (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - z * (uCameraFar - uCameraNear));
  return clamp((viewZ - uCameraNear) / (uCameraFar - uCameraNear), 0.0, 1.0);
}

vec3 sampleTone(vec2 uv) {
  vec3 c = texture(tColor, uv).rgb;
  // Soft compress HDR before gradients so emissive lanterns don't blow out tensor scale
  return c / (vec3(1.0) + c * 0.65);
}

void main() {
  vec2 d = uTexelSize;

  vec3 cTL = sampleTone(vUv + vec2(-d.x,  d.y));
  vec3 cT  = sampleTone(vUv + vec2( 0.0,  d.y));
  vec3 cTR = sampleTone(vUv + vec2( d.x,  d.y));
  vec3 cL  = sampleTone(vUv + vec2(-d.x,  0.0));
  vec3 cR  = sampleTone(vUv + vec2( d.x,  0.0));
  vec3 cBL = sampleTone(vUv + vec2(-d.x, -d.y));
  vec3 cB  = sampleTone(vUv + vec2( 0.0, -d.y));
  vec3 cBR = sampleTone(vUv + vec2( d.x, -d.y));

  vec3 gxC = (cTR + 2.0 * cR + cBR - cTL - 2.0 * cL - cBL) * 0.25;
  vec3 gyC = (cTL + 2.0 * cT + cTR - cBL - 2.0 * cB - cBR) * 0.25;

  // View-space normals (alpha == 0 marks sky pixels)
  vec4 nC  = texture(tNormal, vUv);
  vec4 nTL = texture(tNormal, vUv + vec2(-d.x,  d.y));
  vec4 nT  = texture(tNormal, vUv + vec2( 0.0,  d.y));
  vec4 nTR = texture(tNormal, vUv + vec2( d.x,  d.y));
  vec4 nL  = texture(tNormal, vUv + vec2(-d.x,  0.0));
  vec4 nR  = texture(tNormal, vUv + vec2( d.x,  0.0));
  vec4 nBL = texture(tNormal, vUv + vec2(-d.x, -d.y));
  vec4 nB  = texture(tNormal, vUv + vec2( 0.0, -d.y));
  vec4 nBR = texture(tNormal, vUv + vec2( d.x, -d.y));

  vec3 gxN = (nTR.rgb + 2.0 * nR.rgb + nBR.rgb - nTL.rgb - 2.0 * nL.rgb - nBL.rgb) * 0.25;
  vec3 gyN = (nTL.rgb + 2.0 * nT.rgb + nTR.rgb - nBL.rgb - 2.0 * nB.rgb - nBR.rgb) * 0.25;

  float hasGeo = step(0.35, nC.a);
  // Fuse RGB color gradients with subtle surface normal gradients so smooth 3D curves guide brushstrokes cleanly
  float E = dot(gxC, gxC) + hasGeo * dot(gxN, gxN) * 0.34;
  float G = dot(gyC, gyC) + hasGeo * dot(gyN, gyN) * 0.34;
  float F = dot(gxC, gyC) + hasGeo * dot(gxN, gyN) * 0.34;

  // Combined Normal + Depth Sobel edge signal
  float zTL = linearizeDepth(texture(tDepth, vUv + vec2(-d.x,  d.y)).r);
  float zT  = linearizeDepth(texture(tDepth, vUv + vec2( 0.0,  d.y)).r);
  float zTR = linearizeDepth(texture(tDepth, vUv + vec2( d.x,  d.y)).r);
  float zL  = linearizeDepth(texture(tDepth, vUv + vec2(-d.x,  0.0)).r);
  float zC  = linearizeDepth(texture(tDepth, vUv).r);
  float zR  = linearizeDepth(texture(tDepth, vUv + vec2( d.x,  0.0)).r);
  float zBL = linearizeDepth(texture(tDepth, vUv + vec2(-d.x, -d.y)).r);
  float zB  = linearizeDepth(texture(tDepth, vUv + vec2( 0.0, -d.y)).r);
  float zBR = linearizeDepth(texture(tDepth, vUv + vec2( d.x, -d.y)).r);

  float gxZ = zTR + 2.0 * zR + zBR - zTL - 2.0 * zL - zBL;
  float gyZ = zTL + 2.0 * zT + zTR - zBL - 2.0 * zB - zBR;
  float depthEdge = length(vec2(gxZ, gyZ)) / max(zC * 0.55 + 0.028, 0.03);
  float normalEdge = sqrt(dot(gxN, gxN) + dot(gyN, gyN)) * hasGeo;
  float skyBorder = abs(nR.a - nL.a) + abs(nT.a - nB.a);

  float edgeMag = clamp(normalEdge * 1.15 + smoothstep(0.08, 0.42, depthEdge) * 0.95 + skyBorder * 0.85, 0.0, 1.0);
  fragColor = vec4(E, G, F, edgeMag);
}
`,ot=`
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D tInput;
uniform vec2 uTexelSize;

void main() {
  const float w[5] = float[5](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);
  vec4 acc = texture(tInput, vUv) * w[0];
  for (int i = 1; i < 5; i++) {
    vec2 off = vec2(uTexelSize.x * float(i) * 1.35, 0.0);
    acc += (texture(tInput, vUv + off) + texture(tInput, vUv - off)) * w[i];
  }
  fragColor = acc;
}
`,rt=`
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D tInput;
uniform vec2 uTexelSize;

void main() {
  const float w[5] = float[5](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);
  vec4 acc = texture(tInput, vUv) * w[0];
  for (int i = 1; i < 5; i++) {
    vec2 off = vec2(0.0, uTexelSize.y * float(i) * 1.35);
    acc += (texture(tInput, vUv + off) + texture(tInput, vUv - off)) * w[i];
  }

  float E = acc.x;
  float G = acc.y;
  float F = acc.z;

  float disc = sqrt(max(0.0, (E - G) * (E - G) + 4.0 * F * F));
  float lambda1 = 0.5 * (E + G + disc);
  float lambda2 = 0.5 * (E + G - disc);

  // Tangent runs perpendicular to steepest gradient -> brushstrokes follow ridges & edges
  vec2 t = vec2(lambda1 - E, -F);
  float tLen = length(t);
  t = (tLen > 1e-6) ? (t / tLen) : vec2(1.0, 0.0);

  float aniso = clamp((lambda1 - lambda2) / (lambda1 + lambda2 + 1e-4), 0.0, 1.0);
  fragColor = vec4(t.x * 0.5 + 0.5, t.y * 0.5 + 0.5, aniso, acc.w);
}
`,it=`
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D tColor;
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform sampler2D tTensor; // (tx, ty, anisotropy, blurredEdge)

uniform vec2 uResolution;
uniform vec2 uTexelSize;
uniform float uCameraNear;
uniform float uCameraFar;
uniform float uTime;
uniform int uStyle;     // 0=kuwahara, 1=inkwash, 2=moebius, 3=spiderverse
uniform int uPassMode;  // 0=final, 1=base, 2=normal, 3=depth, 4=field/edge
uniform float uSplit;   // 0..1 vertical wipe (left=Base PBR, right=Stylized)
uniform vec4 uParams;   // style-specific sliders p1..p4

const float PI = 3.14159265359;

float luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 linearToSrgb(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
}

vec3 sampleDisplayColor(vec2 uv) {
  return linearToSrgb(acesToneMap(texture(tColor, clamp(uv, vec2(0.001), vec2(0.999))).rgb));
}

float linearizeDepth(float d) {
  float z = d * 2.0 - 1.0;
  float viewZ = (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - z * (uCameraFar - uCameraNear));
  return clamp((viewZ - uCameraNear) / (uCameraFar - uCameraNear), 0.0, 1.0);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * valueNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// Compute crisp Normal + Depth edge magnitude at any UV (supports UV wobble)
vec2 detectEdges(vec2 uv, float scale) {
  vec2 d = uTexelSize * scale;
  vec4 nC  = texture(tNormal, uv);
  vec4 nTL = texture(tNormal, uv + vec2(-d.x,  d.y));
  vec4 nT  = texture(tNormal, uv + vec2( 0.0,  d.y));
  vec4 nTR = texture(tNormal, uv + vec2( d.x,  d.y));
  vec4 nL  = texture(tNormal, uv + vec2(-d.x,  0.0));
  vec4 nR  = texture(tNormal, uv + vec2( d.x,  0.0));
  vec4 nBL = texture(tNormal, uv + vec2(-d.x, -d.y));
  vec4 nB  = texture(tNormal, uv + vec2( 0.0, -d.y));
  vec4 nBR = texture(tNormal, uv + vec2( d.x, -d.y));

  vec3 gxN = nTR.rgb + 2.0 * nR.rgb + nBR.rgb - nTL.rgb - 2.0 * nL.rgb - nBL.rgb;
  vec3 gyN = nTL.rgb + 2.0 * nT.rgb + nTR.rgb - nBL.rgb - 2.0 * nB.rgb - nBR.rgb;
  float hasGeo = step(0.35, nC.a);
  float nEdge = sqrt(dot(gxN, gxN) + dot(gyN, gyN)) * 0.42 * hasGeo;

  float zTL = linearizeDepth(texture(tDepth, uv + vec2(-d.x,  d.y)).r);
  float zT  = linearizeDepth(texture(tDepth, uv + vec2( 0.0,  d.y)).r);
  float zTR = linearizeDepth(texture(tDepth, uv + vec2( d.x,  d.y)).r);
  float zL  = linearizeDepth(texture(tDepth, uv + vec2(-d.x,  0.0)).r);
  float zC  = linearizeDepth(texture(tDepth, uv).r);
  float zR  = linearizeDepth(texture(tDepth, uv + vec2( d.x,  0.0)).r);
  float zBL = linearizeDepth(texture(tDepth, uv + vec2(-d.x, -d.y)).r);
  float zB  = linearizeDepth(texture(tDepth, uv + vec2( 0.0, -d.y)).r);
  float zBR = linearizeDepth(texture(tDepth, uv + vec2( d.x, -d.y)).r);

  float gxZ = zTR + 2.0 * zR + zBR - zTL - 2.0 * zL - zBL;
  float gyZ = zTL + 2.0 * zT + zTR - zBL - 2.0 * zB - zBR;
  float silhouette = abs(nR.a - nL.a) + abs(nT.a - nB.a) + abs(nTR.a - nBL.a) * 0.5 + abs(nTL.a - nBR.a) * 0.5;
  float dEdge = length(vec2(gxZ, gyZ)) / max(zC * 0.48 + 0.024, 0.025) + silhouette * 0.9;
  return vec2(nEdge, dEdge);
}

// Soft local emissive bloom for lanterns / celestial cores
vec3 sampleWarmBloom(vec2 uv, float spread) {
  vec3 acc = vec3(0.0);
  const vec2 dirs[8] = vec2[8](
    vec2(1.0, 0.0), vec2(-1.0, 0.0), vec2(0.0, 1.0), vec2(0.0, -1.0),
    vec2(0.707, 0.707), vec2(-0.707, 0.707), vec2(0.707, -0.707), vec2(-0.707, -0.707)
  );
  for (int i = 0; i < 8; i++) {
    vec3 c1 = texture(tColor, uv + dirs[i] * uTexelSize * spread).rgb;
    vec3 c2 = texture(tColor, uv + dirs[i] * uTexelSize * spread * 2.1).rgb;
    acc += max(c1 - vec3(1.05), vec3(0.0)) * 0.65;
    acc += max(c2 - vec3(1.05), vec3(0.0)) * 0.35;
  }
  return acc / 8.0;
}

// ============================================================================
// STYLE 0: ARCANE / ANISOTROPIC KUWAHARA PAINTERLY (8-Sector Polynomial Filter)
// ============================================================================
vec3 renderKuwahara(vec2 uv) {
  vec4 tf = texture(tTensor, uv);
  vec2 tDir = normalize(tf.xy * 2.0 - 1.0 + vec2(1e-5, 0.0));
  float aniso = tf.z;
  float blurredEdge = tf.w;
  vec4 nC = texture(tNormal, uv);
  float isGeo = step(0.35, nC.a);

  // Resolution-normalized kernel radius so 720p preview & 2K export have consistent bold painterly brushwork!
  float resScale = clamp(uResolution.y / 720.0, 0.85, 2.2);
  float radius = uParams.x * resScale;
  float alpha = max(0.32, 2.15 - uParams.y * 0.68);
  float impastoAmt = uParams.z;
  float splitTone = uParams.w;

  // Keep sky silky broad gouache clouds while focusing expressive directional strokes on 3D geometry
  float effRadius = mix(radius * 0.85, radius * 1.18, isGeo);
  float effAniso = aniso * mix(0.25, 1.0, isGeo);
  float a = effRadius * clamp((alpha + effAniso) / alpha, 0.48, 2.35);
  float b = effRadius * clamp(alpha / (alpha + effAniso), 0.38, 1.85);

  mat2 rot = mat2(tDir.x, -tDir.y, tDir.y, tDir.x);

  vec4 m[8];
  vec3 s[8];
  for (int k = 0; k < 8; k++) {
    m[k] = vec4(0.0);
    s[k] = vec3(0.0);
  }

  // Polynomial sector weighting parameters (Kyprianidis et al.)
  const float zeta = 2.0 / 6.0;
  const float zeroCross = 0.58;
  const float sinZeroCross = sin(zeroCross);
  const float eta = (zeta + cos(zeroCross)) / (sinZeroCross * sinZeroCross);

  // 11x11 elliptical lattice (81 taps) with broad Gaussian falloff: lush Arcane brushwork + fast 2K export!
  const int HALF_STEPS = 5;
  float stepA = a / float(HALF_STEPS);
  float stepB = b / float(HALF_STEPS);

  for (int j = -HALF_STEPS; j <= HALF_STEPS; j++) {
    for (int i = -HALF_STEPS; i <= HALF_STEPS; i++) {
      vec2 grid = vec2(float(i) / float(HALF_STEPS), float(j) / float(HALF_STEPS));
      float r2 = dot(grid, grid);
      if (r2 > 1.0) continue;

      vec2 offsetPx = rot * vec2(float(i) * stepA, float(j) * stepB);
      vec3 c = sampleDisplayColor(uv + offsetPx * uTexelSize);

      vec2 v = grid;
      float w[8];
      float sum = 0.0;
      float vxx = zeta - eta * v.x * v.x;
      float vyy = zeta - eta * v.y * v.y;

      float z = max(0.0,  v.y + vxx); w[0] = z * z; sum += w[0];
      z = max(0.0, -v.x + vyy);       w[2] = z * z; sum += w[2];
      z = max(0.0, -v.y + vxx);       w[4] = z * z; sum += w[4];
      z = max(0.0,  v.x + vyy);       w[6] = z * z; sum += w[6];

      vec2 vr = 0.70710678 * vec2(v.x - v.y, v.x + v.y);
      float vrxx = zeta - eta * vr.x * vr.x;
      float vryy = zeta - eta * vr.y * vr.y;

      z = max(0.0,  vr.y + vrxx); w[1] = z * z; sum += w[1];
      z = max(0.0, -vr.x + vryy); w[3] = z * z; sum += w[3];
      z = max(0.0, -vr.y + vrxx); w[5] = z * z; sum += w[5];
      z = max(0.0,  vr.x + vryy); w[7] = z * z; sum += w[7];

      float g = exp(-1.65 * r2) / max(sum, 1e-5);
      for (int k = 0; k < 8; k++) {
        float wk = w[k] * g;
        m[k] += vec4(c * wk, wk);
        s[k] += c * c * wk;
      }
    }
  }

  vec4 outAcc = vec4(0.0);
  const float q = 9.0;
  for (int k = 0; k < 8; k++) {
    vec3 mean = m[k].rgb / max(m[k].w, 1e-5);
    vec3 var = abs(s[k] / max(m[k].w, 1e-5) - mean * mean);
    float sigma2 = var.r + var.g + var.b;
    float w = 1.0 / (1.0 + pow(max(0.0, 290.0 * sigma2), 0.5 * q));
    outAcc += vec4(mean * w, w);
  }
  vec3 painted = outAcc.rgb / max(outAcc.w, 1e-5);

  // Subtle directional impasto brushstroke relief ONLY on 3D forms (keeps sky dreamy & band-free!)
  vec2 brushUv = (rot * (gl_FragCoord.xy / resScale)) * vec2(0.055, 0.24);
  float bristleA = fbm(brushUv);
  float bristleB = fbm(brushUv + vec2(0.0, 0.55));
  float ridge = (bristleB - bristleA) * impastoAmt * (0.35 + 0.65 * aniso) * mix(0.10, 1.0, isGeo);

  // Fine woven oil-canvas linen tooth
  vec2 px = gl_FragCoord.xy / resScale;
  float canvasTooth = (sin(px.x * 1.55) * 0.5 + sin(px.y * 1.55) * 0.5) * 0.008
                    + (valueNoise(px * 0.45) - 0.5) * 0.016;

  // Arcane-inspired painterly color richness + warm-key / cool-shadow split toning
  float lum = luma(painted);
  vec3 warmLift = vec3(1.10, 0.99, 0.85);
  vec3 coolShadow = vec3(0.75, 0.84, 1.16);
  vec3 graded = painted * mix(coolShadow, warmLift, smoothstep(0.14, 0.78, lum));
  painted = mix(painted, graded, splitTone * 0.82);

  // Boost chromatic vibrance like rich gouache / oil pigment
  float maxC = max(painted.r, max(painted.g, painted.b));
  float minC = min(painted.r, min(painted.g, painted.b));
  float satBoost = 1.0 + (1.0 - (maxC - minC)) * 0.26;
  painted = mix(vec3(luma(painted)), painted, satBoost);

  // Apply impasto bristle highlight + subtle canvas tooth
  painted += vec3(1.06, 0.96, 0.84) * ridge * (0.30 + lum * 0.60);
  painted += canvasTooth * impastoAmt * 0.72;

  // Expressive burnt-umber / indigo painted contour accent (preserve bright brass/lantern glow without dark smudging)
  vec2 edges = detectEdges(uv, 0.85 * resScale);
  float farFade = 1.0 - smoothstep(0.45, 0.78, linearizeDepth(texture(tDepth, uv).r));
  float contour = smoothstep(0.28, 0.75, edges.x * 0.85 + edges.y * 0.55) * isGeo * farFade * (1.0 - smoothstep(0.52, 0.86, lum));
  vec3 strokeTint = mix(vec3(0.11, 0.09, 0.17), vec3(0.26, 0.14, 0.11), smoothstep(0.25, 0.65, lum));
  painted = mix(painted, strokeTint, contour * 0.24 * (0.7 + 0.3 * bristleA));

  // Add warm lantern / highlight bloom so painted glow pops off the canvas
  vec3 bloom = sampleWarmBloom(uv, 4.8 * resScale);
  painted += bloom * vec3(1.12, 0.86, 0.58) * 0.42;

  // Soft gallery vignette
  vec2 vc = uv - 0.5;
  painted *= 1.0 - dot(vc, vc) * 0.26;
  return clamp(painted, 0.0, 1.0);
}

// ============================================================================
// STYLE 1: ORIENTAL INK WASH & MINERAL PIGMENT (青绿水墨皴法)
// ============================================================================
vec3 renderInkWash(vec2 uv) {
  float resScale = clamp(uResolution.y / 760.0, 0.85, 2.1);
  vec2 px = gl_FragCoord.xy / resScale;
  vec4 tf = texture(tTensor, uv);
  vec2 tDir = normalize(tf.xy * 2.0 - 1.0 + vec2(1e-5, 0.0));
  float aniso = tf.z;
  float blurredEdge = tf.w;
  vec4 nC = texture(tNormal, uv);
  float isGeo = step(0.35, nC.a);
  float linDepth = linearizeDepth(texture(tDepth, uv).r);

  float inkWeight = uParams.x;
  float feibai = uParams.y;
  float mistAmt = uParams.z;
  float pigmentSat = uParams.w;

  // Directional Cunfa (皴法) wash smoothing along structure tensor tangent
  vec3 wash = vec3(0.0);
  float wSum = 0.0;
  for (int i = -3; i <= 3; i++) {
    float fi = float(i);
    float wt = exp(-0.18 * fi * fi);
    vec2 off = tDir * fi * 1.75 * resScale * uTexelSize;
    wash += sampleDisplayColor(uv + off) * wt;
    wSum += wt;
  }
  wash /= wSum;

  // Warm antique Xuan-paper (宣纸) fiber substrate
  float fiberH = valueNoise(vec2(px.x * 0.04, px.y * 0.36));
  float fiberV = valueNoise(vec2(px.x * 0.28, px.y * 0.05));
  float paperCloud = fbm(px * 0.0085);
  float paperGrain = (fiberH * 0.5 + fiberV * 0.5) * 0.6 + paperCloud * 0.4;
  vec3 xuanPaper = mix(vec3(0.90, 0.86, 0.77), vec3(0.96, 0.93, 0.86), paperGrain);
  // Subtle tea-aged deckle gradient near corners
  float cornerAge = dot(uv - 0.5, uv - 0.5);
  xuanPaper = mix(xuanPaper, vec3(0.84, 0.78, 0.67), clamp(cornerAge * 0.85, 0.0, 0.45));

  // Classify scene hues into authentic Song-dynasty mineral pigments
  float lum = luma(wash);
  float warmth = clamp((wash.r - wash.b) * 1.45 + 0.15, 0.0, 1.0);
  float greenness = clamp((wash.g - max(wash.r, wash.b) * 0.78) * 2.4, 0.0, 1.0);
  float emissiveGlow = clamp(luma(texture(tColor, uv).rgb) - 0.88, 0.0, 1.0);

  // Pigment palette: Sumi Indigo, Azurite, Malachite Green, Warm Ochre, Cinnabar Vermilion
  vec3 sumiShadow  = vec3(0.11, 0.15, 0.22);
  vec3 azuriteBlue = vec3(0.15, 0.33, 0.49);
  vec3 malachite   = vec3(0.18, 0.50, 0.44);
  vec3 mineralJade = vec3(0.42, 0.67, 0.58);
  vec3 ochreGold   = vec3(0.79, 0.56, 0.34);
  vec3 vermilion   = vec3(0.83, 0.28, 0.20);

  // Step tone softly like layered mineral watercolors (水墨分五色)
  float bandLum = mix(lum, floor(lum * 5.0 + 0.35) / 5.0, 0.34);

  vec3 coolPigment = mix(sumiShadow, azuriteBlue, smoothstep(0.12, 0.48, bandLum));
  coolPigment = mix(coolPigment, malachite, clamp(greenness * 0.85 + smoothstep(0.32, 0.72, bandLum) * 0.55, 0.0, 1.0));
  coolPigment = mix(coolPigment, mineralJade, smoothstep(0.62, 0.92, bandLum) * 0.75);

  vec3 warmPigment = mix(vec3(0.38, 0.20, 0.16), ochreGold, smoothstep(0.18, 0.62, bandLum));
  warmPigment = mix(warmPigment, vermilion, clamp((wash.r - wash.g) * 2.2, 0.0, 0.85));
  warmPigment = mix(warmPigment, vec3(0.95, 0.79, 0.48), smoothstep(0.68, 0.98, bandLum));

  vec3 mineral = mix(coolPigment, warmPigment, smoothstep(0.28, 0.74, warmth));
  // Preserve subtle ink wash translucency over Xuan paper
  float washOpacity = mix(0.88, 0.42, smoothstep(0.55, 0.95, lum));
  vec3 colored = mix(xuanPaper, mix(vec3(lum * 0.88 + 0.08), mineral, pigmentSat), washOpacity);

  // Keep sky as ethereal Xuan-paper ink-wash mist with faint poetic indigo mountain washes!
  float skyPeak = fbm(vec2(uv.x * 4.2 + 1.3, 0.6)) * 0.16 + 0.42;
  float inSkyMtn = smoothstep(skyPeak + 0.04, skyPeak - 0.03, uv.y) * smoothstep(0.26, 0.44, uv.y);
  vec3 skyWash = mix(xuanPaper, mix(vec3(0.70, 0.79, 0.78), vec3(0.92, 0.84, 0.72), warmth), 0.32);
  skyWash = mix(skyWash, vec3(0.46, 0.57, 0.60), inSkyMtn * 0.24);
  skyWash = mix(skyWash, vec3(0.98, 0.91, 0.70), smoothstep(0.78, 0.98, lum) * 0.72);
  colored = mix(skyWash, colored, isGeo);

  // Soften flat horizontal water/ground planes into luminous Xuan-paper celadon wash (留白水面!)
  vec3 vNorm = normalize(nC.rgb * 2.0 - 1.0);
  float flatGround = smoothstep(0.76, 0.92, vNorm.y) * smoothstep(0.12, 0.32, linDepth) * isGeo;
  float waterWave = smoothstep(0.35, 0.75, fbm(vec2(px.x * 0.018, px.y * 0.11)));
  vec3 liubaiWater = mix(vec3(0.78, 0.84, 0.80), xuanPaper * 0.99, 0.55 + 0.32 * waterWave);
  colored = mix(colored, liubaiWater, flatGround * 0.78);

  // Cunfa brush texture inside rock/foliage midtones
  mat2 rot = mat2(tDir.x, -tDir.y, tDir.y, tDir.x);
  vec2 cunUv = (rot * px) * vec2(0.032, 0.145);
  float cunStroke = fbm(cunUv);
  float midBand = smoothstep(0.14, 0.42, lum) * (1.0 - smoothstep(0.52, 0.82, lum)) * isGeo * (1.0 - flatGround);
  colored *= 1.0 - (1.0 - smoothstep(0.32, 0.68, cunStroke)) * midBand * (0.20 + aniso * 0.18);

  // Calligraphic dry-brush "Feibai" (飞白) ink outlines + ink pooling halo (fade cleanly before far horizon)
  float farOutlineFade = 1.0 - smoothstep(0.42, 0.72, linDepth);
  vec2 wobble = (vec2(fbm(uv * 22.0), fbm(uv * 22.0 + 13.7)) - 0.5) * uTexelSize * 2.2 * resScale;
  vec2 edges = detectEdges(uv + wobble, 1.05 * resScale);
  float rawEdge = (edges.x * 0.92 + edges.y * 1.08) * farOutlineFade;

  // Feibai breaks thin/lit edges into expressive dry-brush streaks while dark contours stay bold
  float dryNoise = fbm((rot * px) * vec2(0.055, 0.22));
  float dryBreak = smoothstep(feibai * 0.55, feibai * 0.55 + 0.32, dryNoise + rawEdge * 0.52 + (1.0 - lum) * 0.24);
  float inkLine = smoothstep(0.20, 0.58, rawEdge * inkWeight) * mix(1.0, dryBreak, feibai);

  // Ink bleed (晕染): blurred edge spreads softly into paper fibers
  float bleed = smoothstep(0.12, 0.55, blurredEdge) * (0.35 + 0.65 * paperGrain) * isGeo;
  vec3 sumiInk = vec3(0.08, 0.10, 0.13);

  // Liubai (留白) depth mist fading distant peaks & lake gracefully into Xuan paper
  float mist = smoothstep(0.18, 0.68, linDepth) * mistAmt * isGeo;
  float mistWisp = smoothstep(0.30, 0.78, fbm(px * 0.007 + vec2(uTime * 0.08, 0.0)));
  mist = clamp(mist * (0.78 + 0.32 * mistWisp), 0.0, 0.88);

  vec3 result = mix(colored, xuanPaper * 1.02, mist);
  result = mix(result, sumiInk * 1.65, bleed * 0.26 * (1.0 - mist * 0.7));
  result = mix(result, sumiInk, clamp(inkLine * (1.0 - mist * 0.65), 0.0, 0.93));

  // Warm vermilion / gold lantern glow accents punch through the ink wash cleanly
  vec3 warmGlow = sampleWarmBloom(uv, 4.0 * resScale);
  result += warmGlow * vec3(1.05, 0.55, 0.24) * 0.34 + emissiveGlow * vec3(0.95, 0.58, 0.22) * 0.25;

  // Fine Xuan-paper absorption texture across entire plate
  result *= 0.96 + 0.07 * paperGrain;
  return clamp(result, 0.0, 1.0);
}

// ============================================================================
// STYLE 2: MOEBIUS / LIGNE CLAIRE HAND-DRAWN INK & CROSS-HATCHING (莫比乌斯手绘)
// ============================================================================
float hatchLine(vec2 px, float angle, float spacing, float thickness) {
  float c = cos(angle);
  float s = sin(angle);
  vec2 p = vec2(px.x * c - px.y * s, px.x * s + px.y * c);
  // Subtle hand-drawn waviness along the pen stroke
  float wave = (valueNoise(vec2(p.x * 0.03, floor(p.y / spacing) * 3.7)) - 0.5) * 1.6;
  float dist = abs(fract((p.y + wave) / spacing) - 0.5);
  return 1.0 - smoothstep(thickness - 0.05, thickness + 0.05, dist);
}

vec3 renderMoebius(vec2 uv) {
  float resScale = clamp(uResolution.y / 760.0, 0.85, 2.1);
  vec2 px = gl_FragCoord.xy / resScale;
  vec4 nC = texture(tNormal, uv);
  float isGeo = step(0.35, nC.a);
  float linDepth = linearizeDepth(texture(tDepth, uv).r);

  float lineWeight = uParams.x;
  float wobbleAmt = uParams.y;
  float hatchAmt = uParams.z;
  float pastelAmt = uParams.w;

  // Paper-grain UV wobble for organic fountain-pen ink contours
  vec2 wobbleField = vec2(
    valueNoise(px * 0.042 + vec2(4.1, 8.7)) - 0.5,
    valueNoise(px * 0.042 + vec2(29.3, 14.2)) - 0.5
  );
  vec2 wUv = uv + wobbleField * uTexelSize * wobbleAmt * 2.5 * resScale;

  // Smooth local color average for clean flat Ligne Claire color fills
  vec3 c = sampleDisplayColor(wUv);
  vec3 cAvg = (
    c * 2.0 +
    sampleDisplayColor(wUv + vec2(uTexelSize.x, 0.0) * 1.4 * resScale) +
    sampleDisplayColor(wUv - vec2(uTexelSize.x, 0.0) * 1.4 * resScale) +
    sampleDisplayColor(wUv + vec2(0.0, uTexelSize.y) * 1.4 * resScale) +
    sampleDisplayColor(wUv - vec2(0.0, uTexelSize.y) * 1.4 * resScale)
  ) / 6.0;

  float lum = luma(cAvg);

  // Crisp 4-step Moebius tonal cel banding
  float celLum = floor(lum * 4.2 + 0.22) / 4.2;
  float smoothCel = mix(lum, celLum, 0.68);
  vec3 baseCol = cAvg * (smoothCel / max(lum, 0.04));

  // Moebius sunlit pastel alchemy: warm cream/apricot lights, muted turquoise/terracotta mids, dusty periwinkle shadows
  vec3 shadowTint  = vec3(0.41, 0.43, 0.64);
  vec3 midTint     = vec3(0.84, 0.78, 0.72);
  vec3 hiTint      = vec3(1.00, 0.92, 0.78);
  vec3 pastelRamp  = mix(shadowTint, midTint, smoothstep(0.14, 0.52, smoothCel));
  pastelRamp       = mix(pastelRamp, hiTint, smoothstep(0.52, 0.88, smoothCel));

  // Blend original local hue softly with pastel studio harmony
  vec3 pastelized = mix(baseCol, baseCol * 0.55 + pastelRamp * 0.52, pastelAmt * 0.72);
  // Lift dark blacks into luminous European comic gouache mid-indigo
  pastelized = mix(vec3(0.24, 0.25, 0.40), pastelized, 0.84);

  // Clean pastel desert-dusk Moebius sky harmony
  vec3 skyPastel = mix(vec3(0.95, 0.82, 0.72), vec3(0.48, 0.63, 0.78), smoothstep(0.15, 0.88, uv.y));
  vec3 skyCol = mix(cAvg, skyPastel, pastelAmt * 0.55);
  vec3 color = mix(skyCol, pastelized, isGeo);

  // Atmospheric pastel haze along depth (Moebius vast architectural scale)
  vec3 hazeCol = vec3(0.86, 0.79, 0.76);
  color = mix(color, hazeCol, smoothstep(0.42, 0.96, linDepth) * 0.34 * isGeo);

  // 3-Tier Luminance-Driven Pen Cross-Hatching in shadow bands
  float paperNoise = fbm(px * 0.055);
  float h1 = hatchLine(px,  0.76, 6.4, 0.115) * smoothstep(0.52, 0.34, lum);
  float h2 = hatchLine(px, -0.76, 6.4, 0.105) * smoothstep(0.34, 0.19, lum);
  float h3 = hatchLine(px,  0.14, 5.2, 0.095) * smoothstep(0.19, 0.08, lum);
  float hatch = clamp((h1 * 0.55 + h2 * 0.65 + h3 * 0.70) * hatchAmt * (0.65 + 0.35 * paperNoise) * isGeo, 0.0, 0.85);

  // Dual-weight Ligne Claire ink outlines (fade cleanly at distant lake horizon)
  float farOutlineFade = 1.0 - smoothstep(0.45, 0.74, linDepth);
  vec2 edges = detectEdges(wUv, 0.95 * resScale);
  float outerLine = smoothstep(0.18, 0.46, edges.y * lineWeight) * farOutlineFade;
  float innerLine = smoothstep(0.22, 0.58, edges.x * lineWeight) * 0.78 * farOutlineFade;
  float inkMask = clamp(max(outerLine, innerLine), 0.0, 1.0);

  vec3 inkColor = vec3(0.12, 0.10, 0.17);
  color = mix(color, inkColor * 1.45, hatch * 0.62);
  color = mix(color, inkColor, inkMask * 0.92);

  // Subtle fine cotton-paper tooth
  float tooth = (valueNoise(px * 0.62) - 0.5) * 0.032 + (paperNoise - 0.5) * 0.024;
  color += tooth;

  // Keep warm lantern/rim accents luminous
  color += sampleWarmBloom(uv, 3.2 * resScale) * vec3(1.0, 0.82, 0.56) * 0.22;
  return clamp(color, 0.0, 1.0);
}

// ============================================================================
// STYLE 3: SPIDER-VERSE BEN-DAY HALFTONE & CMYK CHROMATIC PRINT (纵横宇宙)
// ============================================================================
vec3 comicBaseGrade(vec2 uv) {
  vec3 c = sampleDisplayColor(uv);
  float lum = luma(c);
  // Punchy 3-tier comic cel quantization with rich electric contrast
  float qLum = smoothstep(0.08, 0.16, lum) * 0.28
             + smoothstep(0.34, 0.42, lum) * 0.36
             + smoothstep(0.68, 0.76, lum) * 0.38;
  vec3 poster = c * ((qLum + 0.06) / max(lum + 0.04, 0.06));
  // Boost chromatic punch like Spider-Verse color scripting
  poster = mix(vec3(luma(poster)), poster, 1.38);
  // Push deep shadows to comic indigo-plum & warm highlights to crisp amber-magenta pop
  vec3 tint = mix(vec3(0.62, 0.64, 1.18), vec3(1.14, 0.98, 0.92), smoothstep(0.18, 0.78, lum));
  return clamp(poster * tint, 0.0, 1.0);
}

vec3 renderSpiderVerse(vec2 uv) {
  float resScale = clamp(uResolution.y / 760.0, 0.85, 2.1);
  vec2 px = gl_FragCoord.xy / resScale;
  vec4 nC = texture(tNormal, uv);
  float isGeo = step(0.35, nC.a);
  float linDepth = linearizeDepth(texture(tDepth, uv).r);

  float dotScale = uParams.x;
  float cmykAmt = uParams.y;
  float hatchAmt = uParams.z;
  float outlineAmt = uParams.w;

  vec2 edges = detectEdges(uv, 1.0 * resScale);
  float rawEdge = clamp(edges.x * 0.85 + edges.y * 1.1, 0.0, 1.0);

  // Depth-of-field & edge-gated CMYK print plate misregistration!
  float coc = clamp(abs(linDepth - 0.38) * 1.9 + rawEdge * 0.75 + length(uv - 0.5) * 0.55, 0.0, 1.25);
  vec2 plateOffset = vec2(2.8, -1.6) * uTexelSize * resScale * coc * cmykAmt;

  vec3 cR = comicBaseGrade(uv + plateOffset);
  vec3 cG = comicBaseGrade(uv);
  vec3 cB = comicBaseGrade(uv - plateOffset);
  vec3 col = vec3(cR.r, cG.g, cB.b);

  // Crisp cyan / magenta misregistration fringe along strong silhouettes
  float edgeL = detectEdges(uv + plateOffset * 0.85, 0.9 * resScale).y;
  float edgeR = detectEdges(uv - plateOffset * 0.85, 0.9 * resScale).y;
  col += vec3(0.0, 0.88, 0.96) * smoothstep(0.28, 0.65, edgeL) * 0.32 * cmykAmt;
  col += vec3(1.0, 0.14, 0.58) * smoothstep(0.28, 0.65, edgeR) * 0.32 * cmykAmt;

  float lum = luma(cG);

  // 45-degree rotated Ben-Day Halftone Dots in sunlit highlights & mid-tones
  float cellSize = mix(10.5, 5.2, clamp(dotScale / 1.2, 0.0, 1.0));
  vec2 rotPx = mat2(0.70710678, -0.70710678, 0.70710678, 0.70710678) * (px / cellSize);
  vec2 cellF = fract(rotPx) - 0.5;
  float dist = length(cellF);

  // Bright specular / lit highlights get bright golden/cream Ben-Day pop dots
  float hiStrength = smoothstep(0.54, 0.90, lum) * isGeo;
  float hiDot = 1.0 - smoothstep(hiStrength * 0.42 - 0.05, hiStrength * 0.42 + 0.05, dist);
  vec3 popDotColor = mix(vec3(1.0, 0.86, 0.36), vec3(1.0, 0.98, 0.88), smoothstep(0.72, 0.95, lum));
  col = mix(col, popDotColor, hiDot * 0.46 * step(0.15, dotScale));

  // Midtone shadow transition gets offset magenta/cyan Ben-Day comic screen dots
  vec2 rotPx2 = mat2(0.866, -0.5, 0.5, 0.866) * (px / (cellSize * 1.08));
  float dist2 = length(fract(rotPx2) - 0.5);
  float midBand = smoothstep(0.22, 0.36, lum) * (1.0 - smoothstep(0.46, 0.64, lum)) * isGeo;
  float midDot = 1.0 - smoothstep(midBand * 0.36 - 0.05, midBand * 0.36 + 0.05, dist2);
  col = mix(col, col * vec3(0.55, 0.28, 0.72), midDot * 0.42 * step(0.15, dotScale));

  // Bold hand-inked comic diagonal shadow hatching (Sony Imageworks style!)
  float sh1 = hatchLine(px, -0.68, 5.8, 0.145) * smoothstep(0.32, 0.12, lum);
  float sh2 = hatchLine(px,  0.52, 6.2, 0.120) * smoothstep(0.16, 0.05, lum);
  float shadowHatch = clamp((sh1 + sh2 * 0.85) * hatchAmt * isGeo, 0.0, 0.92);
  col = mix(col, vec3(0.04, 0.03, 0.09), shadowHatch * 0.84);

  // Vivid Rim Light Pop using View-Space Normal facing angle!
  vec3 vNorm = normalize(nC.rgb * 2.0 - 1.0);
  float rim = pow(1.0 - abs(vNorm.z), 3.0) * isGeo;
  vec3 rimHue = mix(vec3(0.08, 0.92, 1.0), vec3(1.0, 0.22, 0.62), smoothstep(-0.35, 0.45, vNorm.x));
  col += rimHue * rim * 0.58;

  // Bold variable-weight comic ink outlines (thicker in foreground/shadows, seamless at horizon)
  float farOutlineFade = 1.0 - smoothstep(0.46, 0.74, linDepth);
  float inkThresh = mix(0.26, 0.14, 1.0 - linDepth);
  float comicInk = smoothstep(inkThresh, inkThresh + 0.24, rawEdge * outlineAmt * (1.15 - lum * 0.35)) * isGeo * farOutlineFade;
  col = mix(col, vec3(0.04, 0.03, 0.07), comicInk * 0.96);

  // Neon / warm lantern halftone bloom
  col += sampleWarmBloom(uv, 4.2 * resScale) * vec3(1.15, 0.72, 0.42) * 0.42;

  // Subtle comic newsprint grain
  col += (hash12(floor(px * 0.75)) - 0.5) * 0.025;
  return clamp(col, 0.0, 1.0);
}

// ============================================================================
// PASS 4 DIAGNOSTIC: STRUCTURE TENSOR FLOW FIELD & EDGE MASK VISUALIZATION
// ============================================================================
vec3 renderFlowFieldDiagnostic(vec2 uv) {
  float resScale = clamp(uResolution.y / 760.0, 0.85, 2.1);
  vec2 px = gl_FragCoord.xy / resScale;
  vec4 tf = texture(tTensor, uv);
  vec2 tDir = normalize(tf.xy * 2.0 - 1.0 + vec2(1e-5, 0.0));
  float aniso = tf.z;
  float edge = tf.w;
  vec4 nC = texture(tNormal, uv);
  float isGeo = step(0.35, nC.a);

  if (uStyle == 0) {
    // Line-Integral-Convolution style directional streamline visualization of Structure Tensor!
    float lic = 0.0;
    vec2 p = uv;
    for (int i = -6; i <= 6; i++) {
      vec2 stepUv = uv + tDir * float(i) * 1.45 * uTexelSize * resScale;
      lic += valueNoise(stepUv * uResolution / (2.4 * resScale));
    }
    lic /= 13.0;
    float angle = atan(tDir.y, tDir.x);
    vec3 dirColor = 0.55 + 0.45 * cos(angle * 2.0 + vec3(0.0, 2.094, 4.188));
    vec3 baseBg = vec3(0.07, 0.08, 0.12);
    vec3 fieldCol = mix(baseBg, dirColor, 0.24 + aniso * 0.76);
    fieldCol *= 0.58 + 0.92 * smoothstep(0.28, 0.74, lic);
    fieldCol += vec3(1.0, 0.92, 0.72) * smoothstep(0.35, 0.85, edge) * 0.35 * isGeo;
    return clamp(fieldCol, 0.0, 1.0);
  }

  // For Ink / Moebius / Spider-Verse: crisp multi-channel Normal (cyan) + Depth (amber) + Luminance edge mask
  vec2 edges = detectEdges(uv, 1.0 * resScale);
  vec3 maskCol = vec3(0.06, 0.07, 0.11);
  maskCol += vec3(0.22, 0.82, 0.95) * smoothstep(0.12, 0.55, edges.x) * 0.95;
  maskCol += vec3(1.00, 0.58, 0.24) * smoothstep(0.14, 0.52, edges.y) * 1.05;
  maskCol += vec3(0.75, 0.45, 0.98) * aniso * 0.22 * isGeo;
  return clamp(maskCol, 0.0, 1.0);
}

void main() {
  vec3 baseLit = sampleDisplayColor(vUv);

  if (uPassMode == 1) {
    fragColor = vec4(baseLit, 1.0);
    return;
  }
  if (uPassMode == 2) {
    vec4 n = texture(tNormal, vUv);
    vec3 skyGrid = vec3(0.07, 0.08, 0.12) + 0.02 * step(0.95, fract(vUv.x * 24.0)) + 0.02 * step(0.95, fract(vUv.y * 14.0));
    fragColor = vec4(mix(skyGrid, n.rgb, step(0.35, n.a)), 1.0);
    return;
  }
  if (uPassMode == 3) {
    vec4 n = texture(tNormal, vUv);
    float d = linearizeDepth(texture(tDepth, vUv).r);
    float vis = pow(1.0 - d, 1.65);
    vec3 depthRamp = mix(vec3(0.08, 0.06, 0.16), vec3(0.92, 0.86, 1.0), vis);
    fragColor = vec4(mix(vec3(0.05, 0.05, 0.09), depthRamp, step(0.35, n.a)), 1.0);
    return;
  }
  if (uPassMode == 4) {
    fragColor = vec4(renderFlowFieldDiagnostic(vUv), 1.0);
    return;
  }

  // Final Stylized Mode + Interactive Live A/B Split Wipe!
  // Left of uSplit shows Base PBR, right of uSplit shows Stylized Output
  if (uSplit > 0.002 && vUv.x < uSplit) {
    fragColor = vec4(baseLit, 1.0);
    return;
  }

  vec3 stylized;
  if (uStyle == 0) {
    stylized = renderKuwahara(vUv);
  } else if (uStyle == 1) {
    stylized = renderInkWash(vUv);
  } else if (uStyle == 2) {
    stylized = renderMoebius(vUv);
  } else {
    stylized = renderSpiderVerse(vUv);
  }

  fragColor = vec4(stylized, 1.0);
}
`,st="./",lt=new Ee;function nt(m){let t=m>>>0;return()=>{t|=0,t=t+1831565813|0;let a=Math.imul(t^t>>>15,1|t);return a=a+Math.imul(a^a>>>7,61|a)^a,((a^a>>>14)>>>0)/4294967296}}function ne({top:m,mid:t,horizon:a,bottom:u,sunDir:v,sunColor:n,cloudColor:e,moonMode:r}){const i=new Te(80,48,32),o=new M({glslVersion:A,side:Ge,depthWrite:!1,uniforms:{uTop:{value:new z(m)},uMid:{value:new z(t)},uHorizon:{value:new z(a)},uBottom:{value:new z(u)},uSunDir:{value:new Ue(...v).normalize()},uSunColor:{value:new z(n)},uCloudColor:{value:new z(e)},uMoonMode:{value:r?1:0},uTime:{value:0}},vertexShader:`
      out vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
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
    `}),l=new H(i,o);return l.userData.isSky=!0,l.renderOrder=-10,{mesh:l,material:o}}function se(m,t,a,u,v=.24){const n=new We(t,a,28,1,!0),e=n.attributes.position;for(let o=0;o<e.count;o++)if(e.getY(o)>0){const l=Math.atan2(e.getZ(o),e.getX(o));e.setX(o,Math.cos(l)*m),e.setZ(o,Math.sin(l)*m)}n.computeVertexNormals();const r=new M({glslVersion:A,transparent:!0,depthWrite:!1,blending:De,side:Oe,uniforms:{uColor:{value:new z(u)},uOpacity:{value:v},uTime:{value:0}},vertexShader:`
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
    `,fragmentShader:`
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
    `}),i=new H(n,r);return i.userData.isSky=!0,i.renderOrder=8,{mesh:i,material:r,geometry:n}}function ct(){const m=new ke(180,180,1,1),t=new M({glslVersion:A,uniforms:{uTime:{value:0},uNearCol:{value:new z("#142a42")},uFarCol:{value:new z("#3c3e66")},uHorizonGlow:{value:new z("#e39062")},uSpecGlow:{value:new z("#ffbe78")}},vertexShader:`
      out vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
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
    `}),a=new H(m,t);return a.rotation.x=-Math.PI/2,a.position.y=-.35,{mesh:a,material:t,geometry:m}}async function ce(m,t){const a=`${st}models/stylized/${m}`,u=await fetch(a,{signal:t});if(!u.ok)throw new Error(`Failed to load ${a} (${u.status})`);const v=await u.arrayBuffer();if(t!=null&&t.aborted)return null;const n=await lt.parseAsync(v,"");return t!=null&&t.aborted?null:n.scene}function me(m){const t=[];return m.traverse(a=>{var n,e;if(!a.isMesh)return;const u=Array.isArray(a.material)?a.material:[a.material];let v=!1;for(const r of u)r&&(r.emissive&&r.emissiveIntensity>.5&&r.emissive.r+r.emissive.g+r.emissive.b>.2&&(v=!0),(e=(n=a.geometry)==null?void 0:n.attributes)!=null&&e.color&&r.vertexColors!==void 0&&(r.vertexColors=!0,r.needsUpdate=!0),t.push(r));t.push(a.geometry),a.castShadow=!v,a.receiveShadow=!v}),t}function Le(m,t,a,u){const v=new Te(.032,6,5),n=new Ie({color:a,transparent:!0,opacity:.85,depthWrite:!1,blending:De}),e=new Q,r=[],i=nt(u);for(let o=0;o<m;o++){const l=new H(v,n),h=t.cx+(i()-.5)*t.rx*2,x=t.cy+(i()-.5)*t.ry*2,S=t.cz+(i()-.5)*t.rz*2;l.position.set(h,x,S),l.userData.isSky=!0,e.add(l),r.push({mesh:l,x:h,y:x,z:S,speed:.25+i()*.5,phase:i()*6.28})}return{group:e,update(o){for(const l of r)l.mesh.position.set(l.x+Math.sin(o*l.speed*.7+l.phase)*.22,l.y+Math.sin(o*l.speed+l.phase)*.35,l.z+Math.cos(o*l.speed*.6+l.phase)*.22)},dispose(){v.dispose(),n.dispose()}}}async function mt(m){const t=await ce("cathedral.glb",m);if(!t)return null;const a=new Q,u=me(t);t.rotation.y=Math.PI,a.add(t);const v=ne({top:"#0c1330",mid:"#2c2954",horizon:"#df8552",bottom:"#121526",sunDir:[-.28,.38,-.88],sunColor:"#ffd48c",cloudColor:"#e89d72",moonMode:!1});a.add(v.mesh),u.push(v.mesh.geometry,v.material);const n=new le("#6b85cf","#1f162b",.95),e=new F("#ffba6b",3.4);e.position.set(7.5,11.5,-9),e.castShadow=!0,e.shadow.mapSize.set(2048,2048),e.shadow.camera.near=1,e.shadow.camera.far=32,e.shadow.camera.left=-9,e.shadow.camera.right=9,e.shadow.camera.top=10,e.shadow.camera.bottom=-4,e.shadow.bias=-5e-4,e.shadow.normalBias=.03;const r=new F("#4a9cff",1.55);r.position.set(-8,5.5,6.5);const i=new Fe("#ff9e44",32,18,Math.PI*.34,.65,1.3);i.position.set(0,5.1,-5.2),i.target.position.set(.2,.4,1.5);const o=new _("#ff9634",18,10,1.45);o.position.set(0,2.85,-3.45);const l=new _("#ffad4d",14,11,1.5);l.position.set(0,4.95,.35),a.add(n,e,r,i,i.target,o,l);const h=se(1.25,2.65,9.2,"#ffb862",.24);h.mesh.position.set(.2,3.35,-1.65),h.mesh.rotation.set(.68,0,-.14);const x=se(.85,2.1,8.4,"#6aaeff",.13);x.mesh.position.set(-1.35,3.85,.45),x.mesh.rotation.set(.35,0,-.58),a.add(h.mesh,x.mesh),u.push(h.geometry,h.material,x.geometry,x.material);const S=Le(36,{cx:0,cy:3.1,cz:-1,rx:3.4,ry:2.6,rz:4.5},"#ffdf9e",501);a.add(S.group);const w=t.getObjectByName("Anim_Relic"),c=t.getObjectByName("Anim_Chandelier"),f=w?w.position.y:2.75;return{root:a,update(g){v.material.uniforms.uTime.value=g,h.material.uniforms.uTime.value=g,x.material.uniforms.uTime.value=g,S.update(g),o.intensity=17.5+Math.sin(g*3.4)*1.8,l.intensity=13.5+Math.cos(g*2.9)*1.2,w&&(w.position.y=f+Math.sin(g*1.45)*.14,w.rotation.y=g*.55),c&&(c.rotation.z=Math.sin(g*.85)*.045,c.rotation.x=Math.cos(g*.72)*.03)},dispose(){var g;S.dispose();for(const C of u)(g=C==null?void 0:C.dispose)==null||g.call(C)}}}async function ut(m){const t=await ce("observatory.glb",m);if(!t)return null;const a=new Q,u=me(t);a.add(t);const v=ne({top:"#111d40",mid:"#3b4273",horizon:"#eb9660",bottom:"#1c2944",sunDir:[-.48,.28,-.83],sunColor:"#ffe4a8",cloudColor:"#f5b082",moonMode:!0});a.add(v.mesh),u.push(v.mesh.geometry,v.material);const n=ct();a.add(n.mesh),u.push(n.geometry,n.material);const e=new le("#7698e0","#23203d",1.15),r=new F("#ffbc72",3.25);r.position.set(11,13,8),r.castShadow=!0,r.shadow.mapSize.set(2048,2048),r.shadow.camera.near=2,r.shadow.camera.far=36,r.shadow.camera.left=-9,r.shadow.camera.right=9,r.shadow.camera.top=9,r.shadow.camera.bottom=-5,r.shadow.bias=-5e-4,r.shadow.normalBias=.03;const i=new F("#5ccdff",1.95);i.position.set(-10,6,-9);const o=new _("#ff9e42",14,10,1.5);o.position.set(.8,2,1.4);const l=new _("#5ee4ff",8,6.5,1.6);l.position.set(1.6,6.2,1.8),a.add(e,r,i,o,l);const h=se(.32,1.45,7.2,"#7ce6ff",.16);h.mesh.position.set(2.55,7.25,2.25),h.mesh.rotation.set(.45,0,-.62),a.add(h.mesh),u.push(h.geometry,h.material);const x=t.getObjectByName("Anim_Dome"),S=t.getObjectByName("Anim_Beacon"),w=x?x.rotation.y:0;return{root:a,update(c){if(v.material.uniforms.uTime.value=c,n.material.uniforms.uTime.value=c,h.material.uniforms.uTime.value=c,x&&(x.rotation.y=w+Math.sin(c*.25)*.12),S)for(const f of S.children)f.name.startsWith("BeaconRing_0")&&(f.rotation.z=c*.65),f.name.startsWith("BeaconRing_1")&&(f.rotation.x=-.65+c*.85)},dispose(){var c;for(const f of u)(c=f==null?void 0:f.dispose)==null||c.call(f)}}}async function vt(m){const t=await ce("kintsugi.glb",m);if(!t)return null;const a=new Q,u=me(t);t.rotation.y=Math.PI,a.add(t);const v=ne({top:"#0c0e1e",mid:"#231e3c",horizon:"#684556",bottom:"#0b0c16",sunDir:[.32,.22,-.92],sunColor:"#ffbe72",cloudColor:"#7d5066",moonMode:!1});a.add(v.mesh),u.push(v.mesh.geometry,v.material);const n=new le("#768fd6","#21152b",.95),e=new F("#ffcb86",3.25);e.position.set(5.5,7.5,5.2),e.castShadow=!0,e.shadow.mapSize.set(2048,2048),e.shadow.camera.near=1,e.shadow.camera.far=22,e.shadow.camera.left=-4.5,e.shadow.camera.right=4.5,e.shadow.camera.top=5.5,e.shadow.camera.bottom=-1.5,e.shadow.bias=-4e-4,e.shadow.normalBias=.02;const r=new F("#5ad4ff",2.45);r.position.set(-5.8,4.6,-4.5);const i=new F("#eb638b",1.45);i.position.set(-4.2,1.5,4.5);const o=new _("#ffa83b",9.5,6.5,1.6);o.position.set(.35,2.75,.85),a.add(n,e,r,i,o);const l=Le(26,{cx:0,cy:2.35,cz:0,rx:2.1,ry:1.6,rz:1.8},"#ffe099",707);a.add(l.group);const h=t.getObjectByName("Anim_Shards"),x=t.getObjectByName("Anim_Halo"),S=h?h.position.y:2.75;return{root:a,update(w){v.material.uniforms.uTime.value=w,l.update(w),h&&(h.position.y=S+Math.sin(w*1.15)*.09,h.rotation.y=Math.sin(w*.42)*.08),x&&(x.rotation.z=Math.sin(w*.35)*.06,x.rotation.y=Math.cos(w*.28)*.07)},dispose(){var w;l.dispose();for(const c of u)(w=c==null?void 0:c.dispose)==null||w.call(c)}}}function k(m,t,a,u=!1){const v=new Xe(m,t,{minFilter:Se,magFilter:Se,format:$e,type:a,depthBuffer:u,stencilBuffer:!1});if(u){const n=new Je(m,t);n.format=Qe,n.type=et,n.minFilter=Ce,n.magFilter=Ce,v.depthTexture=n}return v}function yt(m,{onSceneReady:t,onFps:a}={}){const u=m.getContext("webgl2",{alpha:!1,antialias:!1,depth:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});if(!u)throw new Error("WebGL 2 unavailable");const n=!!(u.getExtension("EXT_color_buffer_float")||u.getExtension("EXT_color_buffer_half_float"))?tt:ie,e=new _e({canvas:m,context:u,antialias:!1,alpha:!1});e.toneMapping=He,e.shadowMap.enabled=!0,e.shadowMap.type=Ve,e.setClearColor(new z("#0c0e18"),1);const r=new we,i=new Ze(37,16/9,.25,95),o=new Ke(i,m);o.enableDamping=!0,o.dampingFactor=.08,o.enablePan=!1,o.minDistance=2.6,o.maxDistance=18.5,o.maxPolarAngle=Math.PI*.49;const l=new we,h=new Ye(-1,1,1,-1,0,1),x=new ke(2,2),S=new qe,w=new z(.5,.5,1);let c=960,f=540,g=k(c,f,n,!0),C=k(c,f,ie,!0),E=k(c,f,n,!1),G=k(c,f,n,!1),U=k(c,f,n,!1);const W=new be(1/c,1/f),ue=new be(c,f),P=new M({glslVersion:A,depthTest:!1,depthWrite:!1,vertexShader:J,fragmentShader:at,uniforms:{tColor:{value:g.texture},tNormal:{value:C.texture},tDepth:{value:g.depthTexture},uTexelSize:{value:W},uCameraNear:{value:i.near},uCameraFar:{value:i.far}}}),ee=new M({glslVersion:A,depthTest:!1,depthWrite:!1,vertexShader:J,fragmentShader:ot,uniforms:{tInput:{value:E.texture},uTexelSize:{value:W}}}),te=new M({glslVersion:A,depthTest:!1,depthWrite:!1,vertexShader:J,fragmentShader:rt,uniforms:{tInput:{value:G.texture},uTexelSize:{value:W}}}),y=new M({glslVersion:A,depthTest:!1,depthWrite:!1,vertexShader:J,fragmentShader:it,uniforms:{tColor:{value:g.texture},tNormal:{value:C.texture},tDepth:{value:g.depthTexture},tTensor:{value:U.texture},uResolution:{value:ue},uTexelSize:{value:W},uCameraNear:{value:i.near},uCameraFar:{value:i.far},uTime:{value:0},uStyle:{value:0},uPassMode:{value:0},uSplit:{value:0},uParams:{value:new je(8.5,1.75,.76,.65)}}}),O=new H(x,y);l.add(O);function ae(s,d){var p;c=Math.max(64,Math.round(s)),f=Math.max(64,Math.round(d)),e.setSize(c,f,!1),i.aspect=c/f,i.updateProjectionMatrix();for(const b of[g,C,E,G,U])(p=b.depthTexture)==null||p.dispose(),b.dispose();g=k(c,f,n,!0),C=k(c,f,ie,!0),E=k(c,f,n,!1),G=k(c,f,n,!1),U=k(c,f,n,!1),W.set(1/c,1/f),ue.set(c,f),P.uniforms.tColor.value=g.texture,P.uniforms.tNormal.value=C.texture,P.uniforms.tDepth.value=g.depthTexture,ee.uniforms.tInput.value=E.texture,te.uniforms.tInput.value=G.texture,y.uniforms.tColor.value=g.texture,y.uniforms.tNormal.value=C.texture,y.uniforms.tDepth.value=g.depthTexture,y.uniforms.tTensor.value=U.texture}const I=new Map;let V=null,T=null,B=null;function Ne(s){const d=ze.find(p=>p.id===s)||ze[0];i.fov=d.fov,i.position.set(...d.cameraPos),i.updateProjectionMatrix(),o.target.set(...d.target),o.update(),o.saveState()}async function ve(s){if(s===V&&T)return;B==null||B.abort(),B=new AbortController;const{signal:d}=B;if(T&&(r.remove(T.root),T=null),V=s,Ne(s),!I.has(s)){let p;if(s==="cathedral"?p=await mt(d):s==="observatory"?p=await ut(d):p=await vt(d),!p||d.aborted)return;I.set(s,p)}V===s&&(T=I.get(s),r.add(T.root),T.update(L),t==null||t(s),D())}let oe=!0,fe=!0,Z=!1,L=1.6,K=!1,N=0,Y=performance.now(),q=0,j=performance.now();function pe(s,d){s.traverse(p=>{var b;(b=p.userData)!=null&&b.isSky&&(p.visible=d)})}function D(){if(!T)return;const s=Z?Math.floor(L*12)/12:L;T.update(s),y.uniforms.uTime.value=s,P.uniforms.uCameraNear.value=i.near,P.uniforms.uCameraFar.value=i.far,y.uniforms.uCameraNear.value=i.near,y.uniforms.uCameraFar.value=i.far,e.setRenderTarget(g),e.setClearColor(790040,1),e.clear(!0,!0,!1),e.render(r,i),pe(T.root,!1),r.overrideMaterial=S,e.setRenderTarget(C),e.setClearColor(w,0),e.clear(!0,!0,!1),e.render(r,i),r.overrideMaterial=null,pe(T.root,!0),O.material=P,e.setRenderTarget(E),e.render(l,h),O.material=ee,e.setRenderTarget(G),e.render(l,h),O.material=te,e.setRenderTarget(U),e.render(l,h),O.material=y,e.setRenderTarget(null),e.render(l,h)}let re=!1;o.addEventListener("start",()=>{re=!0}),o.addEventListener("end",()=>{re=!1}),o.addEventListener("change",()=>{oe||D()});function de(s){if(!K||document.hidden){N=0;return}const d=Math.min((s-Y)/1e3,.05);if(Y=s,oe&&(L+=d,fe&&!re)){const p=Z?.14:.16,b=(Z?Math.floor(L*12)/12-Math.floor((L-d)*12)/12:d)*p;Math.abs(b)>0&&i.position.sub(o.target).applyAxisAngle(i.up,b).add(o.target)}o.update(),D(),q++,s-j>=600&&(a==null||a(Math.round(q*1e3/(s-j))),q=0,j=s),N=requestAnimationFrame(de)}function he(){K&&!document.hidden?N||(Y=performance.now(),q=0,j=Y,N=requestAnimationFrame(de)):N&&(cancelAnimationFrame(N),N=0)}const ge=new IntersectionObserver(([s])=>{K=s.isIntersecting,K&&D(),he()},{rootMargin:"220px"});ge.observe(m);const xe=new ResizeObserver(()=>{const s=m.clientWidth,d=m.clientHeight;if(!s||!d)return;const p=Math.min(window.devicePixelRatio||1,1.35),R=Math.min(p,1440/s);ae(s*R,d*R),D()});xe.observe(m);const ye=()=>he();document.addEventListener("visibilitychange",ye),ve("cathedral");function Be({width:s=2560,height:d=1440,split:p=null,passMode:b=null,time:R=null}={}){const X=c,$=f,Re=y.uniforms.uSplit.value,Pe=y.uniforms.uPassMode.value,Me=L;p!==null&&(y.uniforms.uSplit.value=p),b!==null&&(y.uniforms.uPassMode.value=b),R!==null&&(L=R),ae(s,d),D();const Ae=m.toDataURL("image/png");return y.uniforms.uSplit.value=Re,y.uniforms.uPassMode.value=Pe,L=Me,ae(X,$),D(),Ae}return{selectScene:ve,updateState({styleIndex:s,passIndex:d,split:p,params:b,isPlaying:R,isAutoOrbit:X,isSteppedFps:$}){s!==void 0&&(y.uniforms.uStyle.value=s),d!==void 0&&(y.uniforms.uPassMode.value=d),p!==void 0&&(y.uniforms.uSplit.value=p),b&&y.uniforms.uParams.value.set(b.p1,b.p2,b.p3,b.p4),R!==void 0&&(oe=R),X!==void 0&&(fe=X),$!==void 0&&(Z=$),D()},setCamera(s,d){i.position.set(...s),o.target.set(...d),o.update(),D()},resetCamera(){o.reset(),D()},captureHighRes:Be,getSceneId:()=>V,dispose(){var s,d;N&&cancelAnimationFrame(N),B==null||B.abort(),ge.disconnect(),xe.disconnect(),document.removeEventListener("visibilitychange",ye),o.dispose();for(const p of I.values())(s=p.dispose)==null||s.call(p);I.clear();for(const p of[g,C,E,G,U])(d=p.depthTexture)==null||d.dispose(),p.dispose();x.dispose(),S.dispose(),P.dispose(),ee.dispose(),te.dispose(),y.dispose(),e.dispose()}}}export{ze as SCENES,St as STYLES,yt as createStylizedEngine};
