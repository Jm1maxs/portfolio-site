import{e as he,H as Qe,D as Ce,P as Oe,b as O,f as dt,g as F,h as r,i as Ke,V as P,T as qe,B as We,j as _,l as ge,m as vt,c as ht,n as gt,o as Se,p as wt,q as xt,G as yt,M as bt,k as St,A as Ct,r as De,s as Mt,t as Pe,u as Tt,R as nt,v as zt,w as mt,x as He,y as kt,W as Dt,N as Pt,S as rt,z as Lt,a as Gt,O as Rt,E as Nt,F as it,I as Bt,J as At,K as Ft,L as lt,Q as Et,U as It,X as Ut,Y as ct,Z as Wt,_ as je}from"./keeper-preview-DI1qU8wA.js";import{S as ut}from"./stylized-lab-rsdUyGCZ.js";import{a as ro}from"./stylized-lab-rsdUyGCZ.js";import"./Primitives-CeZIgbPD.js";import"./technical-DbKiC7bU.js";import"./layers-CPNBBj3L.js";import"./sparkles-CGbMEle_.js";const Ue=`
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Ot=`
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
`,Ht=`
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
`,_t=`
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
`,Vt=`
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
`;function Le(o){let e=o>>>0;return()=>{e|=0,e=e+1831565813|0;let u=Math.imul(e^e>>>15,1|e);return u=u+Math.imul(u^u>>>7,61|u)^u,((u^u>>>14)>>>0)/4294967296}}function $e(o,e,u=[1,1]){const b=document.createElement("canvas");b.width=o,b.height=o;const H=b.getContext("2d");e(H,o);const d=new Tt(b);return d.wrapS=nt,d.wrapT=nt,d.repeat.set(u[0],u[1]),d.colorSpace=zt,d.needsUpdate=!0,d}function et({top:o,mid:e,horizon:u,bottom:b,sunDir:H,sunColor:d,cloudColor:p,moonMode:T}){const c=new ge(75,48,32),f=new De({glslVersion:Pe,side:Mt,depthWrite:!1,uniforms:{uTop:{value:new F(o)},uMid:{value:new F(e)},uHorizon:{value:new F(u)},uBottom:{value:new F(b)},uSunDir:{value:new P(...H).normalize()},uSunColor:{value:new F(d)},uCloudColor:{value:new F(p)},uMoonMode:{value:T?1:0},uTime:{value:0}},vertexShader:`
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
        vec3 sky = mix(uBottom, uHorizon, smoothstep(-0.28, 0.03, h));
        sky = mix(sky, uMid, smoothstep(0.02, 0.30, h));
        sky = mix(sky, uTop, smoothstep(0.24, 0.78, h));

        // Broad dreamy sunset/twilight clouds (low-frequency so oil brushwork stays silky)
        vec2 cloudUv = dir.xz / (abs(dir.y) + 0.42) * 1.1 + vec2(uTime * 0.012, -uTime * 0.005);
        float c1 = fbm(cloudUv * 1.15);
        float c2 = fbm(cloudUv * 2.15 + vec2(3.4, 7.1));
        float cloud = smoothstep(0.46, 0.78, c1 * 0.7 + c2 * 0.3) * smoothstep(0.0, 0.16, h) * (1.0 - smoothstep(0.45, 0.82, h));
        sky = mix(sky, uCloudColor, cloud * 0.58);

        // Luminous moon + warm atmospheric corona
        float sDot = max(dot(dir, uSunDir), 0.0);
        sky += uSunColor * pow(sDot, 6.0) * 0.38;
        sky += uSunColor * pow(sDot, 36.0) * 0.52;
        if (uMoonMode > 0.5) {
          float disc = smoothstep(0.9905, 0.9925, sDot);
          float craters = fbm(dir.xy * 18.0);
          sky = mix(sky, uSunColor * (1.45 - craters * 0.14), disc);
        }

        // Layered poetic distant mountain silhouettes hugging horizon
        if (uMoonMode > 0.5) {
          float az = atan(dir.z, dir.x);
          float mtn1 = 0.045 + 0.095 * fbm(vec2(az * 2.2 + 1.4, 0.5)) - 0.04;
          float mtn2 = 0.015 + 0.062 * fbm(vec2(az * 3.8 + 5.7, 2.1)) - 0.038;
          float inMtn1 = 1.0 - smoothstep(mtn1 - 0.005, mtn1 + 0.005, h);
          float inMtn2 = 1.0 - smoothstep(mtn2 - 0.004, mtn2 + 0.004, h);
          vec3 farMtnCol = mix(uMid * 0.65, uHorizon * 0.78, 0.48);
          vec3 nearMtnCol = mix(uTop * 0.58, uMid * 0.48, 0.52);
          float mistFade = smoothstep(-0.14, 0.04, h);
          sky = mix(sky, farMtnCol, inMtn1 * mistFade * 0.84);
          sky = mix(sky, nearMtnCol, inMtn2 * mistFade * 0.90);
        }

        fragColor = vec4(sky, 1.0);
      }
    `}),z=new r(c,f);return z.userData.isSky=!0,z.renderOrder=-10,{mesh:z,material:f}}function Zt(){const o=new mt(160,160,1,1),e=new De({glslVersion:Pe,uniforms:{uTime:{value:0},uNearCol:{value:new F("#19334d")},uFarCol:{value:new F("#584a70")},uHorizonGlow:{value:new F("#e89a64")},uLanternGlow:{value:new F("#ff9e42")}},vertexShader:`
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
      uniform vec3 uNearCol, uFarCol, uHorizonGlow, uLanternGlow;

      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(p);
        float ripple = sin(p.x * 2.2 + uTime * 0.9) * cos(p.y * 2.8 - uTime * 0.7) * 0.5
                     + sin((p.x + p.y) * 4.5 - uTime * 1.3) * 0.25;

        // Smooth depth/distance transition from deep sapphire pool to misty sunset horizon reflection
        float farMix = smoothstep(5.5, 42.0, dist);
        vec3 col = mix(uNearCol, uFarCol, farMix);
        col = mix(col, uHorizonGlow * 0.85, smoothstep(14.0, 62.0, dist));

        // Warm shimmering pavilion lantern reflection across the water surface
        float lanternRefl = exp(-dist * 0.22) * (0.55 + 0.45 * smoothstep(-0.2, 0.65, ripple));
        col += uLanternGlow * lanternRefl * 0.52;

        // Moonlit specular shimmer path across distant water
        float moonTrack = exp(-abs(p.x + p.y * 0.35) * 0.16) * smoothstep(3.5, 22.0, dist);
        float glint = smoothstep(0.32, 0.75, ripple);
        col += vec3(1.0, 0.88, 0.68) * moonTrack * (0.16 + 0.26 * glint);

        // Soft shoreline foam halo hugging the cliff island base
        float shoreRing = smoothstep(4.6, 3.2, dist) * smoothstep(1.8, 3.1, dist);
        col += vec3(0.55, 0.82, 0.88) * shoreRing * (0.16 + 0.12 * ripple);

        fragColor = vec4(col, 1.0);
      }
    `}),u=new r(o,e);return u.rotation.x=-Math.PI/2,u.position.y=-.62,{mesh:u,material:e}}function Je(o,e,u,b,H=.34,d=.38){const c=o*8,f=[],z=[],Y=[];for(let g=0;g<=16;g++){const i=g/16,l=u+(e-u)*Math.pow(i,.86),y=b*Math.pow(1-i,1.5)-Math.sin(i*Math.PI)*H*b*.34;for(let S=0;S<=c;S++){const B=Math.floor(S/8),E=S%8/8,k=B/o*Math.PI*2+Math.PI/o,R=(B+1)/o*Math.PI*2+Math.PI/o,A=Math.cos(k)+(Math.cos(R)-Math.cos(k))*E,I=Math.sin(k)+(Math.sin(R)-Math.sin(k))*E,K=Math.pow(Math.abs(E-.5)*2,2.3),U=1+K*Math.pow(i,1.85)*.21,w=K*Math.pow(i,2.15)*d,N=Math.sin(E*Math.PI*8)*.018*i*(1-K*.78);f.push(A*l*U,y+w+N,I*l*U),z.push(S/c*o,i)}}const v=c+1;for(let g=0;g<16;g++)for(let i=0;i<c;i++){const l=g*v+i,y=l+1,S=(g+1)*v+i,B=S+1;Y.push(l,S,y,y,S,B)}const L=new kt;return L.setAttribute("position",new He(new Float32Array(f),3)),L.setAttribute("uv",new He(new Float32Array(z),2)),L.setIndex(Y),L.computeVertexNormals(),L}function Yt(o,e,u,b,H){const d=Le(e),p=new ge(o,36,26),T=p.attributes.position,c=new Float32Array(T.count*3),f=new F(u),z=new F(b),Y=new F(H),v=new F,L=d()*10,g=d()*10,i=d()*10;for(let l=0;l<T.count;l++){const y=T.getX(l),S=T.getY(l),B=T.getZ(l),E=y/o,k=S/o,R=B/o,A=Math.sin(k*6.2+L)*.08+Math.cos(E*3.1+R*3.4+g)*.13,I=Math.sin(E*4.4-k*2.5+i)*Math.cos(R*3.8+L)*.14,K=1+A+I,U=y*K,w=B*K,N=S*(k>.25?.72+A*.42:.94+I*.45);T.setXYZ(l,U,N,w);const Q=Math.max(0,Math.min(1,k*.5+.5+A*.55));Q>.56?v.copy(z).lerp(f,(Q-.56)/.44):v.copy(Y).lerp(z,Q/.56),c[l*3]=v.r,c[l*3+1]=v.g,c[l*3+2]=v.b}return p.setAttribute("color",new He(c,3)),p.computeVertexNormals(),p}function Xt(o,e,u,b,H){const d=Le(b),p=new ge(1,32,22),T=p.attributes.position,c=new Float32Array(T.count*3),f=new F(H[0]),z=new F(H[1]),Y=new F(H[2]),v=new F,L=d()*12;for(let g=0;g<T.count;g++){const i=T.getX(g),l=T.getY(g),y=T.getZ(g),S=Math.sin(i*3.8+L)*Math.cos(y*3.5+L)*.15+Math.sin((i+l)*6.2-L)*.065,B=1+S,E=l<0?l*.48:l*.92;T.setXYZ(g,i*o*B,E*e*B,y*u*B);const k=Math.max(0,Math.min(1,l*.52+.52+S*.45));k>.54?v.copy(z).lerp(f,(k-.54)/.46):v.copy(Y).lerp(z,k/.54),c[g*3]=v.r,c[g*3+1]=v.g,c[g*3+2]=v.b}return p.setAttribute("color",new He(c,3)),p.computeVertexNormals(),p}function Kt(){const o=new he,e=[],u=[],b=et({top:"#131f45",mid:"#424275",horizon:"#eb985e",bottom:"#1f2b47",sunDir:[-.52,.3,-.8],sunColor:"#ffe7ad",cloudColor:"#f5b382",moonMode:!0});o.add(b.mesh),e.push(b.mesh.geometry,b.material);const H=$e(256,(s,n)=>{s.fillStyle="#1e465e",s.fillRect(0,0,n,n);for(let h=0;h<n;h+=16){const C=s.createLinearGradient(h,0,h+16,0);C.addColorStop(0,"#122c3e"),C.addColorStop(.35,"#2b6480"),C.addColorStop(.65,"#3d7f9c"),C.addColorStop(1,"#102536"),s.fillStyle=C,s.fillRect(h,0,16,n)}s.fillStyle="rgba(10, 20, 32, 0.30)";for(let h=0;h<n;h+=24)s.fillRect(0,h,n,4)},[2,2]);e.push(H);const d=$e(256,(s,n)=>{s.fillStyle="#c2baa8",s.fillRect(0,0,n,n);const h=Le(42);for(let C=0;C<n;C+=32){const J=C/32%2===0?0:32;for(let le=-32;le<n;le+=64){const ce=172+Math.floor(h()*32);s.fillStyle=`rgb(${ce+9}, ${ce+3}, ${ce-9})`,s.fillRect(le+J+2,C+2,60,28)}}},[3,2]);e.push(d);const p=new Qe("#7692de","#231e3d",1.2),T=new Ce("#ffbc70",3.05);T.position.set(11,13,9);const c=new Ce("#62ccff",1.75);c.position.set(-10,8,-11);const f=new Oe("#ff9a3a",19,13,1.5);f.position.set(.1,3.15,.1);const z=new Oe("#ffaa4c",7,7,1.55);z.position.set(3.45,1.1,3.15),o.add(p,T,c,f,z);const Y=new O({vertexColors:!0,roughness:.85,metalness:.04}),v=new O({map:d,color:"#e2dac8",roughness:.76,metalness:.05}),L=new O({color:"#bc3326",roughness:.4,metalness:.08}),g=new O({color:"#45231f",roughness:.65,metalness:.06}),i=new O({color:"#ebb04e",roughness:.25,metalness:.8}),l=new O({map:H,roughness:.32,metalness:.2,side:dt}),y=new O({color:"#ffe6b5",emissive:new F("#ffa238"),emissiveIntensity:2.35,roughness:.4}),S=new O({color:"#ff6034",emissive:new F("#ff7a29"),emissiveIntensity:2.8,roughness:.35}),B=new O({color:"#593729",roughness:.88,metalness:.02}),E=new O({vertexColors:!0,roughness:.7,metalness:.02}),k=new O({color:"#a8eef5",emissive:new F("#52bdd4"),emissiveIntensity:.85,roughness:.2,transparent:!0,opacity:.88});e.push(Y,v,L,g,i,l,y,S,B,E,k);const R=Zt();o.add(R.mesh),e.push(R.mesh.geometry,R.material);const A=[[2.75,101,"#5d8a72","#4c5e72","#1d2740",[0,.22,0],[1.24,.82,1.16]],[1.92,102,"#4d7f6c","#3d4e66","#182238",[-2.4,.04,-.45],[1.18,.88,1.08]],[1.7,103,"#808b6c","#535d70","#212b45",[2.2,-.1,.95],[1.15,.72,1.02]],[1.5,104,"#598470","#3c4c66","#19233b",[-1.25,-.24,2.28],[1.14,.65,.96]],[1.98,105,"#487467","#35455e","#172036",[1.48,.16,-2.08],[1.22,.96,1.06]],[1.28,106,"#76866a","#4a556a","#1d263d",[3.42,-.34,3.08],[.98,.56,.98]],[1.62,107,"#4f7a6a","#32415b","#161e34",[-3.95,-.42,1.88],[1.28,.5,.88]],[2.35,108,"#416868","#2e3e59","#151c30",[-3.55,.58,-3.65],[1.08,1.28,1.02]],[2.6,109,"#3a5d66","#2c3d59","#192238",[-11.5,-.35,-13.5],[1.8,.9,1.1]],[2.2,110,"#44686e","#324461","#1b2640",[12.8,-.45,-11.8],[1.6,.78,1]]];for(const[s,n,h,C,J,le,ce]of A){const ze=Yt(s,n,h,C,J),ye=new r(ze,Y);ye.position.set(...le),ye.scale.set(...ce),o.add(ye),e.push(ze)}const I=new Ke([new P(1.18,1.05,1.48),new P(1.6,.65,2.2),new P(1.88,.05,2.7),new P(1.98,-.62,2.95)]),K=new qe(I,26,.25,10,!1),U=new r(K,k);U.scale.set(1.5,1,.45),o.add(U),e.push(K);const w=new We(1.18,.18,.46);e.push(w);for(let s=0;s<6;s++){const n=new r(w,v);n.position.set(.75+s*.24,1.26-s*.23,2.08+s*.36),n.rotation.y=.42,o.add(n)}const N=new he;N.position.set(.05,1.28,-.05),o.add(N);const Q=new _(2.15,2.38,.42,8),D=new _(1.86,1.98,.26,8),ee=new r(Q,v);ee.position.y=.16;const W=new r(D,v);W.position.y=.48,N.add(ee,W),e.push(Q,D);const X=new _(.085,.095,1.95,12),pe=new _(.115,.115,.1,12),ue=new We(1.06,.08,.08);e.push(X,pe,ue);const te=1.56;for(let s=0;s<8;s++){const n=s/8*Math.PI*2+Math.PI/8,h=Math.cos(n)*te,C=Math.sin(n)*te,J=new r(X,L);J.position.set(h,1.55,C);const le=new r(pe,v);le.position.set(h,.65,C);const ce=new r(pe,i);if(ce.position.set(h,2.42,C),N.add(J,le,ce),s!==1){const ze=(s+1)/8*Math.PI*2+Math.PI/8,ye=(h+Math.cos(ze)*te)*.5,Ne=(C+Math.sin(ze)*te)*.5,Ie=new r(ue,L);Ie.position.set(ye,1.05,Ne),Ie.rotation.y=-(n+Math.PI/8)+Math.PI/2;const Xe=new r(ue,g);Xe.position.set(ye,.82,Ne),Xe.rotation.y=Ie.rotation.y,N.add(Ie,Xe)}}const me=new _(.95,.98,1.72,8),ae=new r(me,y);ae.position.y=1.48,N.add(ae),e.push(me);const q=new We(.06,1.78,.06);e.push(q);for(let s=0;s<16;s++){const n=s/16*Math.PI*2,h=new r(q,g);h.position.set(Math.cos(n)*.99,1.48,Math.sin(n)*.99),h.rotation.y=-n,N.add(h)}const se=new _(1.74,1.66,.24,8),j=new r(se,g);j.position.y=2.52,N.add(j),e.push(se);const ne=Je(8,2.78,1.22,1.18,.42,.44),ie=new r(ne,l);ie.position.y=2.52;const oe=new _(1.06,1.14,.96,8),a=new r(oe,L);a.position.y=3.72;const t=new _(.88,.92,.62,8),x=new r(t,y);x.position.y=3.76;const V=Je(8,2.18,.14,1.48,.48,.4),$=new r(V,l);$.position.y=4.02,N.add(ie,a,x,$),e.push(ne,oe,t,V);const re=new _(.18,.26,.18,8),we=new ge(.16,16,12),xe=new ge(.1,14,10),Be=new vt(.06,.36,10),m=new r(re,i);m.position.y=5.46;const G=new r(we,i);G.position.y=5.66;const M=new r(xe,i);M.position.y=5.9;const Z=new r(Be,i);Z.position.y=6.16,N.add(m,G,M,Z),e.push(re,we,xe,Be);const fe=new ge(.19,14,12),be=new _(.11,.11,.06,8),Me=new _(.015,.035,.22,6);e.push(fe,be,Me);const Ae=[];for(let s=0;s<4;s++){const n=s/4*Math.PI*2+Math.PI/8,h=new he;h.position.set(Math.cos(n)*2.3,2.66,Math.sin(n)*2.3);const C=new r(fe,S);C.scale.set(.88,1.24,.88),C.position.y=-.34;const J=new r(be,i);J.position.y=-.14;const le=new r(be,i);le.position.y=-.54;const ce=new r(Me,L);ce.position.y=-.68,h.add(C,J,le,ce),N.add(h),Ae.push({pivot:h,phase:s*1.4})}const Te=new he;o.add(Te);const Fe=new Ke([new P(-2.65,.95,.25),new P(-3.18,2.08,.58),new P(-2.74,3.22,.92),new P(-1.85,3.92,1.38),new P(-.85,4.22,1.72)]),ke=new qe(Fe,34,.21,12,!1),Ge=ke.attributes.position;for(let s=0;s<Ge.count;s++){const h=Math.floor(s/13)/34,C=Fe.getPoint(Math.min(1,h)),J=1.18-h*.72;Ge.setXYZ(s,C.x+(Ge.getX(s)-C.x)*J,C.y+(Ge.getY(s)-C.y)*J,C.z+(Ge.getZ(s)-C.z)*J)}ke.computeVertexNormals(),Te.add(new r(ke,B)),e.push(ke);const pt=[[new P(-3,2.35,.65),new P(-3.98,2.7,1.15),new P(-4.58,2.58,1.55)],[new P(-2.55,3.25,.98),new P(-3.48,3.88,.35),new P(-3.98,4.15,-.35)],[new P(-1.95,3.75,1.3),new P(-2.28,4.58,.95),new P(-2.68,4.98,.65)],[new P(-2.85,1.95,.45),new P(-2.15,2.12,1.55),new P(-1.75,2.02,2.35)],[new P(1.95,.75,-1.75),new P(2.48,1.52,-1.55),new P(2.85,2.18,-1.42)],[new P(2.05,.48,1.05),new P(2.45,1.15,1.42),new P(2.82,1.62,1.58)],[new P(-1.45,.38,1.85),new P(-1.95,.98,2.25),new P(-2.32,1.42,2.48)]];for(const s of pt){const n=new qe(new Ke(s),16,.08,8,!1);Te.add(new r(n,B)),e.push(n)}const de=["#7ac47c","#2e7d60","#14343e"],Ee=["#f79e54","#d9482e","#691d23"],ft=[[-.75,4.28,1.75,1.22,.44,.96,201,de],[-1.58,4.2,1.48,1.08,.4,.86,202,de],[-2.62,5.08,.62,1.28,.46,.98,203,de],[-3.2,4.82,.92,.96,.36,.82,204,de],[-4.06,4.22,-.32,1.25,.44,1.02,205,de],[-4.56,2.68,1.52,1.15,.4,.92,206,de],[-3.74,2.88,1.12,.94,.36,.8,207,de],[-1.74,2.14,2.38,1,.36,.82,208,de],[2.78,2.22,-1.48,1.12,.44,.95,209,de],[3.22,1.78,-.95,.92,.38,.8,210,de],[2.85,1.7,1.6,.84,.34,.72,211,Ee],[2.42,1.38,1.38,.62,.28,.58,213,Ee],[-2.35,1.48,2.5,.78,.32,.68,212,Ee],[-1.92,1.2,2.25,.56,.26,.54,214,Ee]];for(const[s,n,h,C,J,le,ce,ze]of ft){const ye=Xt(C,J,le,ce,ze),Ne=new r(ye,E);Ne.position.set(s,n,h),Te.add(Ne),e.push(ye)}const _e=new he;_e.position.set(3.42,.24,3.08);const tt=new r(new _(.28,.36,.18,6),v),Ve=new r(new _(.11,.14,.58,6),v);Ve.position.y=.36;const Ze=new r(new _(.18,.18,.28,6),y);Ze.position.y=.78;const Ye=new r(Je(6,.48,.08,.28,.25,.09),v);Ye.position.y=.9,_e.add(tt,Ve,Ze,Ye),o.add(_e),e.push(tt.geometry,Ve.geometry,Ze.geometry,Ye.geometry);const ot=new ge(.048,8,6),at=new ht({color:"#ffe092",transparent:!0,opacity:.92,depthWrite:!1,blending:gt});e.push(ot,at);const st=[],Re=Le(808);for(let s=0;s<30;s++){const n=new r(ot,at),h=Re()*Math.PI*2,C=2+Re()*4.5,J=.4+Re()*5.6;n.position.set(Math.cos(h)*C,J,Math.sin(h)*C),n.userData.isSky=!0,o.add(n),st.push({mesh:n,ang:h,rad:C,baseY:J,speed:.25+Re()*.45,phase:Re()*6.28})}return u.push(s=>{b.material.uniforms.uTime.value=s,R.material.uniforms.uTime.value=s,f.intensity=18.5+Math.sin(s*3.2)*1.4;for(const n of Ae)n.pivot.rotation.z=Math.sin(s*1.55+n.phase)*.085,n.pivot.rotation.x=Math.cos(s*1.2+n.phase)*.05;Te.rotation.z=Math.sin(s*.65)*.008;for(const n of st){const h=n.ang+s*.08*n.speed;n.mesh.position.set(Math.cos(h)*n.rad,n.baseY+Math.sin(s*n.speed+n.phase)*.35,Math.sin(h)*n.rad)}}),{root:o,update(s){for(const n of u)n(s)},dispose(){var s;for(const n of e)(s=n.dispose)==null||s.call(n)}}}function qt(){const o=new he,e=[],u=et({top:"#0b1024",mid:"#232044",horizon:"#6e4761",bottom:"#0c0d1a",sunDir:[.35,.26,-.9],sunColor:"#ffbe78",cloudColor:"#8d5b7a",moonMode:!1});o.add(u.mesh),e.push(u.mesh.geometry,u.material);const b=$e(512,(a,t)=>{const x=a.createLinearGradient(0,0,t,t);x.addColorStop(0,"#28777d"),x.addColorStop(.45,"#5baaa0"),x.addColorStop(.75,"#dea36a"),x.addColorStop(1,"#325a7e"),a.fillStyle=x,a.fillRect(0,0,t,t);const V=Le(99);for(let $=0;$<42;$++){a.strokeStyle=$%3===0?"rgba(255, 224, 152, 0.38)":"rgba(18, 42, 58, 0.28)",a.lineWidth=1.5+V()*3.5,a.beginPath();const re=V()*t;a.moveTo(0,re),a.bezierCurveTo(t*.33,re+(V()-.5)*120,t*.66,re+(V()-.5)*120,t,re+(V()-.5)*80),a.stroke()}},[2,1]);e.push(b);const H=new Qe("#768fd6","#21152b",1.15),d=new Ce("#ffc67c",3.15);d.position.set(7,9,6);const p=new Ce("#4dd8ff",2.45);p.position.set(-8,5,-6);const T=new Ce("#f06490",1.5);T.position.set(-5,-2,7);const c=new Oe("#ffa142",15,9.5,1.5);c.position.set(0,2.38,0),o.add(H,d,p,T,c);const f=new O({color:"#2b3146",roughness:.72,metalness:.14}),z=new O({color:"#ccc8d8",roughness:.48,metalness:.08}),Y=new O({color:"#9e9ab0",roughness:.56,metalness:.1}),v=new O({color:"#ebb252",roughness:.24,metalness:.85}),L=new O({color:"#c96846",roughness:.34,metalness:.72}),g=new O({map:b,roughness:.26,metalness:.28}),i=new O({color:"#fff0c2",emissive:new F("#ff9a38"),emissiveIntensity:3.1,roughness:.15}),l=new O({color:"#63dce8",emissive:new F("#1c7d9c"),emissiveIntensity:.72,roughness:.14,metalness:.35}),y=new O({color:"#ff6347",emissive:new F("#e6452e"),emissiveIntensity:1.5,roughness:.25});e.push(f,z,Y,v,L,g,i,l,y);const S=new _(14,14.5,.24,64),B=new r(S,f);B.position.y=-.14,o.add(B),e.push(S);for(const a of[1.95,2.85,4.15,5.8]){const t=new Se(a,.025,8,72),x=new r(t,v);x.rotation.x=Math.PI/2,x.position.y=-.01,o.add(x),e.push(t)}const E=new r(new _(1.55,1.75,.28,8),f);E.position.y=.12;const k=new r(new _(1.18,1.32,.24,16),z);k.position.y=.36;const R=new r(new _(.76,.86,.82,28),z);R.position.y=.86;const A=new r(new Se(.88,.055,12,48),v);A.rotation.x=Math.PI/2,A.position.y=.49;const I=new r(new Se(.82,.06,12,48),v);I.rotation.x=Math.PI/2,I.position.y=1.24,o.add(E,k,R,A,I),e.push(E.geometry,k.geometry,R.geometry,A.geometry,I.geometry);const K=new _(.055,.055,.72,10);e.push(K);for(let a=0;a<16;a++){const t=a/16*Math.PI*2,x=new r(K,Y);x.position.set(Math.cos(t)*.8,.86,Math.sin(t)*.8),o.add(x)}const U=new wt(.82,.24,210,44,2,3),w=U.attributes.position,N=U.attributes.normal,Q=U.attributes.uv;for(let a=0;a<w.count;a++){const t=Q.getX(a),x=Q.getY(a),V=Math.sin(x*Math.PI*12+t*Math.PI*6)*.026;w.setXYZ(a,w.getX(a)+N.getX(a)*V,w.getY(a)+N.getY(a)*V,w.getZ(a)+N.getZ(a)*V)}U.computeVertexNormals();const D=new r(U,g);D.position.y=2.48,o.add(D),e.push(U);const ee=new ge(.28,24,20),W=new r(ee,i);W.position.y=2.48,o.add(W),e.push(ee);const X=[],pe=[{r:1.56,tube:.048,tilt:[.42,.2,.25],speed:[.22,.35,0],mat:v,beads:12},{r:1.94,tube:.042,tilt:[-.55,.4,.65],speed:[-.18,.24,.14],mat:L,beads:16},{r:2.34,tube:.036,tilt:[.82,-.35,-.22],speed:[.12,-.19,.08],mat:v,beads:8}],ue=new We(.055,.14,.055),te=new ge(.11,14,12);e.push(ue,te);for(let a=0;a<pe.length;a++){const t=pe[a],x=new he;x.position.y=2.48,x.rotation.set(...t.tilt);const V=new Se(t.r,t.tube,16,96);x.add(new r(V,t.mat)),e.push(V);for(let re=0;re<t.beads;re++){const we=re/t.beads*Math.PI*2,xe=new r(ue,v);xe.position.set(Math.cos(we)*t.r,Math.sin(we)*t.r,0),xe.rotation.z=we+Math.PI/2,x.add(xe)}const $=new r(te,a===1?l:y);$.position.set(t.r,0,0),x.add($),o.add(x),X.push({group:x,baseTilt:t.tilt,speed:t.speed})}const me=new he;me.position.set(0,2.05,-1.95);const ae=new Se(2.85,.26,14,56,Math.PI*1.24),q=new r(ae,f);q.rotation.z=-Math.PI*.12;const se=new Se(2.56,.045,10,56,Math.PI*1.18),j=new r(se,v);j.rotation.z=-Math.PI*.09,me.add(q,j),o.add(me),e.push(ae,se);const ne=new xt(.28,0);e.push(ne);const ie=[],oe=Le(314);for(let a=0;a<10;a++){const t=a/10*Math.PI*2+.3,x=a%3===0?3.25:2.65+oe()*.85,V=.85+a%4*.85+oe()*.35,$=new r(ne,a%2===0?l:L);$.scale.set(.65,1.55+oe()*.65,.65),$.position.set(Math.cos(t)*x,V,Math.sin(t)*x),o.add($),ie.push({mesh:$,ang:t,rad:x,y:V,phase:oe()*6.28,spin:.4+oe()*.7})}return{root:o,update(a){u.material.uniforms.uTime.value=a,D.rotation.y=a*.34,D.rotation.x=Math.sin(a*.45)*.18,D.position.y=2.48+Math.sin(a*1.1)*.08,W.position.y=D.position.y,c.position.y=D.position.y;for(const t of X)t.group.rotation.x=t.baseTilt[0]+a*t.speed[0],t.group.rotation.y=t.baseTilt[1]+a*t.speed[1],t.group.rotation.z=t.baseTilt[2]+a*t.speed[2];for(const t of ie){const x=t.ang+a*.12;t.mesh.position.set(Math.cos(x)*t.rad,t.y+Math.sin(a*1.2+t.phase)*.18,Math.sin(x)*t.rad),t.mesh.rotation.y=a*t.spin,t.mesh.rotation.x=Math.sin(a*.7+t.phase)*.45}},dispose(){var a;for(const t of e)(a=t.dispose)==null||a.call(t)}}}async function jt(o){var Q;const e=new he,u=[],b=et({top:"#121736",mid:"#342e5e",horizon:"#c97b68",bottom:"#121426",sunDir:[-.55,.34,-.78],sunColor:"#ffd496",cloudColor:"#d98f7c",moonMode:!0});e.add(b.mesh),u.push(b.mesh.geometry,b.material);const H=new Qe("#8ba5eb","#2a1d3d",1.25),d=new Ce("#ffcb88",2.9);d.position.set(4.5,7.5,5.5);const p=new Ce("#62d6ff",2.65);p.position.set(-5.5,4.2,-4.5);const T=new Ce("#ff7d5e",1.95);T.position.set(4.2,2.6,-5.2);const c=new Oe("#ff9b3d",10,7,1.5);c.position.set(-1.05,1.48,.55),e.add(H,d,p,T,c);const f=new O({color:"#393e56",roughness:.72,metalness:.12}),z=new O({color:"#ebb352",roughness:.26,metalness:.8}),Y=new O({color:"#ff6636",emissive:new F("#ff8c30"),emissiveIntensity:2.8,roughness:.3});u.push(f,z,Y);const v=new r(new _(1.42,1.62,.24,24),f);v.position.y=-.12;const L=new r(new Se(1.26,.036,10,56),z);L.rotation.x=Math.PI/2,L.position.y=.01;const g=new r(new Se(1.36,.05,12,56,Math.PI*1.08),z);g.position.set(0,1.02,-.78),g.rotation.z=-Math.PI*.04,e.add(v,L,g),u.push(v.geometry,L.geometry,g.geometry);const i=new he,l=new r(new ge(.135,14,12),Y);l.scale.set(.86,1.25,.86);const y=new r(new _(.075,.075,.048,8),z);y.position.y=.155;const S=new r(new _(.075,.075,.048,8),z);S.position.y=-.155,i.add(l,y,S),e.add(i),u.push(l.geometry,y.geometry,S.geometry);const B=new yt().setMeshoptDecoder(bt),E=await fetch(St,{signal:o});if(!E.ok)throw new Error("Failed to load keeper-preview.glb");const k=await B.parseAsync(await E.arrayBuffer(),"");if(o!=null&&o.aborted){for(const D of u)(Q=D.dispose)==null||Q.call(D);return null}const R=k.scene,A=R.getObjectByProperty("isSkinnedMesh",!0),I=R.getObjectByName("Hips"),K=I?I.position.z:0;A!=null&&A.material&&(A.material.roughness=.62,A.material.metalness=.06),e.add(R);const U=new Ct(R),w=k.animations[2]||k.animations[0];w&&(U.clipAction(w).reset().play(),U.setTime(.35));let N=0;return{root:e,update(D){b.material.uniforms.uTime.value=D;const ee=Math.max(0,Math.min(.12,D-N));N=D,ee>0&&U.update(ee),I&&(R.position.z=(K-I.position.z)*R.scale.z);const W=Math.sin(D*.72)*.45;i.position.set(-.96+Math.sin(W)*.18,1.48+Math.sin(D*1.75)*.12,.32+Math.cos(W)*.25),c.position.copy(i.position),g.rotation.y=Math.sin(D*.35)*.08},dispose(){var D,ee,W,X,pe,ue,te,me,ae,q,se,j,ne,ie,oe;U.stopAllAction(),U.uncacheRoot(R),A&&((pe=(X=(W=(ee=(D=A.material)==null?void 0:D.map)==null?void 0:ee.source)==null?void 0:W.data)==null?void 0:X.close)==null||pe.call(X),(me=(te=(ue=A.material)==null?void 0:ue.map)==null?void 0:te.dispose)==null||me.call(te),(q=(ae=A.material)==null?void 0:ae.dispose)==null||q.call(ae),(j=(se=A.geometry)==null?void 0:se.dispose)==null||j.call(se),(ie=(ne=A.skeleton)==null?void 0:ne.dispose)==null||ie.call(ne));for(const a of u)(oe=a.dispose)==null||oe.call(a)}}}function ve(o,e,u,b=!1){const H=new At(o,e,{minFilter:lt,magFilter:lt,format:Ft,type:u,depthBuffer:b,stencilBuffer:!1});if(b){const d=new Et(o,e);d.format=It,d.type=Ut,d.minFilter=ct,d.magFilter=ct,H.depthTexture=d}return H}function ao(o,{onSceneReady:e,onFps:u}={}){const b=o.getContext("webgl2",{alpha:!1,antialias:!1,depth:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0});if(!b)throw new Error("WebGL 2 unavailable");const d=!!(b.getExtension("EXT_color_buffer_float")||b.getExtension("EXT_color_buffer_half_float"))?Wt:je,p=new Dt({canvas:o,context:b,antialias:!1,alpha:!1});p.toneMapping=Pt,p.setClearColor(new F("#0c0e18"),1);const T=new rt,c=new Lt(37,16/9,.25,95),f=new Gt(c,o);f.enableDamping=!0,f.dampingFactor=.08,f.enablePan=!1,f.minDistance=2.6,f.maxDistance=18.5,f.maxPolarAngle=Math.PI*.49;const z=new rt,Y=new Rt(-1,1,1,-1,0,1),v=new mt(2,2),L=new Nt,g=new F(.5,.5,1);let i=960,l=540,y=ve(i,l,d,!0),S=ve(i,l,je,!0),B=ve(i,l,d,!1),E=ve(i,l,d,!1),k=ve(i,l,d,!1);const R=new it(1/i,1/l),A=new it(i,l),I=new De({glslVersion:Pe,depthTest:!1,depthWrite:!1,vertexShader:Ue,fragmentShader:Ot,uniforms:{tColor:{value:y.texture},tNormal:{value:S.texture},tDepth:{value:y.depthTexture},uTexelSize:{value:R},uCameraNear:{value:c.near},uCameraFar:{value:c.far}}}),K=new De({glslVersion:Pe,depthTest:!1,depthWrite:!1,vertexShader:Ue,fragmentShader:Ht,uniforms:{tInput:{value:B.texture},uTexelSize:{value:R}}}),U=new De({glslVersion:Pe,depthTest:!1,depthWrite:!1,vertexShader:Ue,fragmentShader:_t,uniforms:{tInput:{value:E.texture},uTexelSize:{value:R}}}),w=new De({glslVersion:Pe,depthTest:!1,depthWrite:!1,vertexShader:Ue,fragmentShader:Vt,uniforms:{tColor:{value:y.texture},tNormal:{value:S.texture},tDepth:{value:y.depthTexture},tTensor:{value:k.texture},uResolution:{value:A},uTexelSize:{value:R},uCameraNear:{value:c.near},uCameraFar:{value:c.far},uTime:{value:0},uStyle:{value:0},uPassMode:{value:0},uSplit:{value:0},uParams:{value:new Bt(8.5,1.75,.76,.65)}}}),N=new r(v,w);z.add(N);function Q(m,G){var M;i=Math.max(64,Math.round(m)),l=Math.max(64,Math.round(G)),p.setSize(i,l,!1),c.aspect=i/l,c.updateProjectionMatrix();for(const Z of[y,S,B,E,k])(M=Z.depthTexture)==null||M.dispose(),Z.dispose();y=ve(i,l,d,!0),S=ve(i,l,je,!0),B=ve(i,l,d,!1),E=ve(i,l,d,!1),k=ve(i,l,d,!1),R.set(1/i,1/l),A.set(i,l),I.uniforms.tColor.value=y.texture,I.uniforms.tNormal.value=S.texture,I.uniforms.tDepth.value=y.depthTexture,K.uniforms.tInput.value=B.texture,U.uniforms.tInput.value=E.texture,w.uniforms.tColor.value=y.texture,w.uniforms.tNormal.value=S.texture,w.uniforms.tDepth.value=y.depthTexture,w.uniforms.tTensor.value=k.texture}const D=new Map;let ee=null,W=null,X=null;function pe(m){const G=ut.find(M=>M.id===m)||ut[0];c.fov=G.fov,c.position.set(...G.cameraPos),c.updateProjectionMatrix(),f.target.set(...G.target),f.update(),f.saveState()}async function ue(m){if(m===ee&&W)return;X==null||X.abort(),X=new AbortController;const{signal:G}=X;if(W&&(T.remove(W.root),W=null),ee=m,pe(m),!D.has(m)){let M;if(m==="pavilion"?M=Kt():m==="astrolabe"?M=qt():M=await jt(G),!M||G.aborted)return;D.set(m,M)}ee===m&&(W=D.get(m),T.add(W.root),W.update(q),e==null||e(m),t())}let te=!0,me=!0,ae=!1,q=1.6,se=!1,j=0,ne=performance.now(),ie=0,oe=performance.now();function a(m,G){m.traverse(M=>{var Z;(Z=M.userData)!=null&&Z.isSky&&(M.visible=G)})}function t(){if(!W)return;const m=ae?Math.floor(q*12)/12:q;W.update(m),w.uniforms.uTime.value=m,I.uniforms.uCameraNear.value=c.near,I.uniforms.uCameraFar.value=c.far,w.uniforms.uCameraNear.value=c.near,w.uniforms.uCameraFar.value=c.far,p.setRenderTarget(y),p.setClearColor(790040,1),p.clear(!0,!0,!1),p.render(T,c),a(W.root,!1),T.overrideMaterial=L,p.setRenderTarget(S),p.setClearColor(g,0),p.clear(!0,!0,!1),p.render(T,c),T.overrideMaterial=null,a(W.root,!0),N.material=I,p.setRenderTarget(B),p.render(z,Y),N.material=K,p.setRenderTarget(E),p.render(z,Y),N.material=U,p.setRenderTarget(k),p.render(z,Y),N.material=w,p.setRenderTarget(null),p.render(z,Y)}let x=!1;f.addEventListener("start",()=>{x=!0}),f.addEventListener("end",()=>{x=!1}),f.addEventListener("change",()=>{te||t()});function V(m){if(!se||document.hidden){j=0;return}const G=Math.min((m-ne)/1e3,.05);if(ne=m,te&&(q+=G,me&&!x)){const M=ae?.14:.16,Z=(ae?Math.floor(q*12)/12-Math.floor((q-G)*12)/12:G)*M;Math.abs(Z)>0&&c.position.sub(f.target).applyAxisAngle(c.up,Z).add(f.target)}f.update(),t(),ie++,m-oe>=600&&(u==null||u(Math.round(ie*1e3/(m-oe))),ie=0,oe=m),j=requestAnimationFrame(V)}function $(){se&&!document.hidden?j||(ne=performance.now(),ie=0,oe=ne,j=requestAnimationFrame(V)):j&&(cancelAnimationFrame(j),j=0)}const re=new IntersectionObserver(([m])=>{se=m.isIntersecting,se&&t(),$()},{rootMargin:"220px"});re.observe(o);const we=new ResizeObserver(()=>{const m=o.clientWidth,G=o.clientHeight;if(!m||!G)return;const M=Math.min(window.devicePixelRatio||1,1.35),fe=Math.min(M,1440/m);Q(m*fe,G*fe),t()});we.observe(o);const xe=()=>$();document.addEventListener("visibilitychange",xe),ue("pavilion");function Be({width:m=2560,height:G=1440,split:M=null,passMode:Z=null,time:fe=null}={}){const be=i,Me=l,Ae=w.uniforms.uSplit.value,Te=w.uniforms.uPassMode.value,Fe=q;M!==null&&(w.uniforms.uSplit.value=M),Z!==null&&(w.uniforms.uPassMode.value=Z),fe!==null&&(q=fe),Q(m,G),t();const ke=o.toDataURL("image/png");return w.uniforms.uSplit.value=Ae,w.uniforms.uPassMode.value=Te,q=Fe,Q(be,Me),t(),ke}return{selectScene:ue,updateState({styleIndex:m,passIndex:G,split:M,params:Z,isPlaying:fe,isAutoOrbit:be,isSteppedFps:Me}){m!==void 0&&(w.uniforms.uStyle.value=m),G!==void 0&&(w.uniforms.uPassMode.value=G),M!==void 0&&(w.uniforms.uSplit.value=M),Z&&w.uniforms.uParams.value.set(Z.p1,Z.p2,Z.p3,Z.p4),fe!==void 0&&(te=fe),be!==void 0&&(me=be),Me!==void 0&&(ae=Me),t()},setCamera(m,G){c.position.set(...m),f.target.set(...G),f.update(),t()},resetCamera(){f.reset(),t()},captureHighRes:Be,getSceneId:()=>ee,dispose(){var m,G;j&&cancelAnimationFrame(j),X==null||X.abort(),re.disconnect(),we.disconnect(),document.removeEventListener("visibilitychange",xe),f.dispose();for(const M of D.values())(m=M.dispose)==null||m.call(M);D.clear();for(const M of[y,S,B,E,k])(G=M.depthTexture)==null||G.dispose(),M.dispose();v.dispose(),L.dispose(),I.dispose(),K.dispose(),U.dispose(),w.dispose(),p.dispose()}}}export{ut as SCENES,ro as STYLES,ao as createStylizedEngine};
