export const FULLSCREEN_VERT = /* glsl */ `
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

// Pass 3: Compute fused Structure Tensor (72% luminance gradient + 28% view-normal gradient)
// + multi-channel Sobel Normal/Depth edge magnitude in .w
export const STRUCTURE_TENSOR_FRAG = /* glsl */ `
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
`

// Pass 4a: Horizontal Gaussian blur of Structure Tensor
export const TENSOR_BLUR_H_FRAG = /* glsl */ `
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
`

// Pass 4b: Vertical Gaussian blur + closed-form Eigenvalue / Tangent Orientation / Anisotropy decode
// Output: (tangent.x, tangent.y, anisotropy, smoothedEdge)
export const TENSOR_BLUR_V_FRAG = /* glsl */ `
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
`

// Pass 5: Flagship Unified Multi-Style Composite + Real-Time A/B Wipe + 5-Way Pass Inspector
export const STYLIZED_COMPOSITE_FRAG = /* glsl */ `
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
`
