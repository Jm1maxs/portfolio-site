export const STYLES = [
  {
    id: 'kuwahara',
    index: 0,
    name: '双城厚涂油画',
    en: 'Anisotropic Kuwahara Painterly',
    badge: '4-Pass · Structure Tensor',
    summary:
      '融合图像色彩梯度与视图空间法线梯度构造结构张量（Structure Tensor），经可分离高斯平滑后求解局部主特征方向与各向异性度，驱动 8 扇区多项式椭圆 Kuwahara 滤镜顺着哥特拱肋、雕塑轮廓与金属曲面起笔，并叠加切向厚涂浮雕高光、冷暖双色温分离与油画帆布肌理。',
    tech: 'Structure Tensor · Eigen Orientation · 8-Sector Anisotropic Kuwahara · Impasto Relief',
    defaults: { p1: 8.0, p2: 1.75, p3: 0.72, p4: 0.65 },
    sliders: [
      { key: 'p1', label: '笔触半径', min: 3, max: 12, step: 0.5, unit: 'px' },
      { key: 'p2', label: '各向异性', min: 0.4, max: 2.5, step: 0.05, unit: '×' },
      { key: 'p3', label: '厚涂浮雕', min: 0, max: 1.2, step: 0.04, unit: '' },
      { key: 'p4', label: '冷暖色偏', min: 0, max: 1.0, step: 0.04, unit: '' },
    ],
    shaderQuestion: '查看核心 GLSL · 特征向量主方向与 8 扇区椭圆桑原滤波',
    shaderFile: 'src/ta/stylized/shaders.js · Anisotropic Kuwahara Pass',
    shaderNote:
      '将亮度梯度与视图法线梯度融合写入对称结构张量 (E, G, F)，可分离高斯模糊后闭式解出特征值 λ1/λ2 与切线方向 t，按各向异性度 A 旋转拉伸 8 扇区多项式采样核，实现紧贴形体流向的厚涂油画笔触。',
    shaderCode: `// Pass 4: Solve Structure Tensor orientation & anisotropy
float disc = sqrt(max(0.0, (E - G) * (E - G) + 4.0 * F * F));
float lambda1 = 0.5 * (E + G + disc);
float lambda2 = 0.5 * (E + G - disc);
vec2 tangent = normalize(vec2(lambda1 - E, -F) + vec2(1e-5, 0.0));
float aniso = clamp((lambda1 - lambda2) / (lambda1 + lambda2 + 1e-4), 0.0, 1.0);

// Pass 5: Elliptical 8-sector polynomial Kuwahara kernel
float a = radius * clamp((alpha + aniso) / alpha, 0.48, 2.35);
float b = radius * clamp(alpha / (alpha + aniso), 0.38, 1.85);
vec2 v = mat2(tx, -ty, ty, tx) * vec2(x, y) / vec2(a, b);
float w = pow(max(0.0, v.y + zeta - eta * v.x * v.x), 2.0);`,
  },
  {
    id: 'inkwash',
    index: 1,
    name: '青绿水墨皴法',
    en: 'Oriental Ink Wash & Mineral Pigment',
    badge: 'Multi-Pass · Feibai & Xuan Paper',
    summary:
      '以石青、石绿、赭石与朱砂矿彩重构画面明度层次，沿结构张量主切向施加方向性皴法笔意；法线+深度联合轮廓经纤维噪声调制成毛笔干湿「飞白」与积墨晕染，远景按线性深度渐隐入宣纸留白雾气。',
    tech: 'Mineral Pigment Palette · Dry-Brush Feibai · Ink Bleed · Liubai Depth Mist',
    defaults: { p1: 0.85, p2: 0.68, p3: 0.54, p4: 0.82 },
    sliders: [
      { key: 'p1', label: '焦墨线重', min: 0.2, max: 1.4, step: 0.05, unit: '' },
      { key: 'p2', label: '飞白干笔', min: 0, max: 1.0, step: 0.04, unit: '' },
      { key: 'p3', label: '留白雾距', min: 0.1, max: 1.0, step: 0.04, unit: '' },
      { key: 'p4', label: '青绿矿彩', min: 0.2, max: 1.2, step: 0.04, unit: '' },
    ],
    shaderQuestion: '查看核心 GLSL · 飞白毛笔描边、积墨晕染与青绿矿彩映射',
    shaderFile: 'src/ta/stylized/shaders.js · Oriental Ink Wash Pass',
    shaderNote:
      '利用张量切向采样纤维噪声调制轮廓线阈值，让受光面自然断开成干笔飞白、背光折角处积墨浓重；远处像素按线性深度融入带有宣纸纤维肌理的暖白留白层。',
    shaderCode: `// Dry-brush "Feibai" ink stroke modulated along tangent flow
float strokeNoise = fbm((rot * px) * vec2(0.055, 0.22));
float dryBreak = smoothstep(feibai * 0.55, feibai * 0.55 + 0.32, strokeNoise + rawEdge * 0.52);
float inkLine = smoothstep(0.20, 0.58, rawEdge * inkWeight) * mix(1.0, dryBreak, feibai);
// Liubai (negative-space mist) & Xuan-paper granulation
float mist = smoothstep(0.18, 0.68, linDepth) * mistStrength;
vec3 result = mix(mineralColor, xuanPaper, mist);`,
  },
  {
    id: 'moebius',
    index: 2,
    name: '莫比乌斯手绘线稿',
    en: 'Moebius Ligne Claire & Cross-Hatching',
    badge: 'Organic Wobble · 3-Tier Hatching',
    summary:
      '在 G-Buffer 采样阶段注入连续纸纹 UV 抖动，生成富有手绘钢笔韵律的双重粗细清线（外轮廓重线 + 建筑结构细线），并配合明暗照度渐进叠加三阶钢笔交叉排线与莫比乌斯柔和粉彩调色。',
    tech: 'Displaced Normal+Depth Sobel · 3-Tier Cross-Hatching · Pastel Cel Grading',
    defaults: { p1: 0.92, p2: 0.60, p3: 0.78, p4: 0.68 },
    sliders: [
      { key: 'p1', label: '钢笔线重', min: 0.3, max: 1.5, step: 0.05, unit: '' },
      { key: 'p2', label: '手绘抖动', min: 0, max: 1.2, step: 0.05, unit: 'px' },
      { key: 'p3', label: '交叉排线', min: 0, max: 1.2, step: 0.04, unit: '' },
      { key: 'p4', label: '粉彩柔化', min: 0.2, max: 1.0, step: 0.04, unit: '' },
    ],
    shaderQuestion: '查看核心 GLSL · UV 纸纹抖动双边检边与三阶亮度排线',
    shaderFile: 'src/ta/stylized/shaders.js · Moebius Ligne Claire Pass',
    shaderNote:
      '采样法线与深度缓冲前施加低频噪声 UV 微偏，避免机械硬边感；随后按光照亮度在阴影区依次叠加 45° / -45° / 密织三层钢笔排线，呈现纯正欧漫建筑手绘质感。',
    shaderCode: `// Paper-grain UV displacement for organic hand-inked lines
vec2 wUv = uv + wobbleField * uTexelSize * wobbleAmt * 2.5 * resScale;
vec2 edges = detectEdges(wUv, 0.95 * resScale);
float ink = clamp(max(smoothstep(0.18, 0.46, edges.y * lineWeight),
                      smoothstep(0.22, 0.58, edges.x * lineWeight) * 0.78), 0.0, 1.0);
// 3-tier luminance-driven cross-hatching in shadow bands
float h1 = hatchLine(px,  0.76, 6.4, 0.115) * smoothstep(0.52, 0.34, lum);
float h2 = hatchLine(px, -0.76, 6.4, 0.105) * smoothstep(0.34, 0.19, lum);`,
  },
  {
    id: 'spiderverse',
    index: 3,
    name: '纵横宇宙潮流印刷',
    en: 'Spider-Verse Ben-Day & Chromatic Print',
    badge: 'Ben-Day Dots · CMYK · On-Twos 12fps',
    summary:
      '高反差漫画分阶着色结合 45° 旋转 Ben-Day 印刷网点与暗部锐利手绘斜线，随景深偏离焦平面动态触发青/品红 CMYK 印刷错位色散；支持一键开启「12 FPS 抽帧（On Twos）」动画定格，还原美漫电影张力。',
    tech: '45° Ben-Day Halftone · Shadow Hatching · Depth CMYK Misregistration · 12fps On-Twos',
    defaults: { p1: 0.78, p2: 0.85, p3: 0.74, p4: 0.88 },
    sliders: [
      { key: 'p1', label: '网点密度', min: 0.3, max: 1.2, step: 0.04, unit: '' },
      { key: 'p2', label: 'CMYK 错位', min: 0, max: 1.5, step: 0.05, unit: '' },
      { key: 'p3', label: '暗部斜线', min: 0, max: 1.2, step: 0.04, unit: '' },
      { key: 'p4', label: '漫画描边', min: 0.2, max: 1.4, step: 0.05, unit: '' },
    ],
    shaderQuestion: '查看核心 GLSL · 45° Ben-Day 网点与景深驱动 CMYK 印刷错位',
    shaderFile: 'src/ta/stylized/shaders.js · Spider-Verse Print Pass',
    shaderNote:
      '高光与亮中调区用旋转 45° 屏幕网格按亮度映射圆点半径，暗部切入斜向漫画速写线；根据线性深度偏离焦平面的程度叠加青/品红印刷板错位，强化电影景深冲击力。',
    shaderCode: `// Depth-gated CMYK plate misregistration (Cyan / Magenta split)
float coc = clamp(abs(linDepth - 0.38) * 1.9 + rawEdge * 0.75, 0.0, 1.25);
vec2 shift = vec2(2.8, -1.6) * uTexelSize * resScale * coc * cmykAmt;
vec3 col = vec3(comicBaseGrade(uv + shift).r, comicBaseGrade(uv).g, comicBaseGrade(uv - shift).b);
// 45-degree rotated Ben-Day halftone dots driven by highlight intensity
vec2 rotPx = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (px / cellSize);
float hiDot = 1.0 - smoothstep(hiStrength * 0.42 - 0.05, hiStrength * 0.42 + 0.05, length(fract(rotPx) - 0.5));`,
  },
]

export const SCENES = [
  {
    id: 'cathedral',
    name: '日暮圣穹',
    en: 'Sunken Gothic Sanctuary · Blender 5.0',
    caption:
      'Blender 5.0 原创建模与烘焙顶点 AO：尖券哥特肋拱、彩绘玫瑰花窗、丁达尔体积光束、残破穹顶与铁艺烛火吊灯，极致呈现明暗反差与建筑透视张力。',
    cameraPos: [-3.1, 3.65, 8.6],
    target: [0.15, 3.25, -2.0],
    fov: 40,
  },
  {
    id: 'observatory',
    name: '潮汐观星台',
    en: 'Brutalist Coastal Observatory · Blender 5.0',
    caption:
      'Blender 5.0 原创建模与烘焙顶点 AO：柱状玄武岩海蚀崖、粗野主义悬挑清水混凝土、铜绿分瓣穹顶、精密黄铜赤道仪望远镜与悬空螺旋石梯。',
    cameraPos: [7.6, 4.9, 9.8],
    target: [0.05, 2.75, -0.15],
    fov: 38,
  },
  {
    id: 'kintsugi',
    name: '金缮断像',
    en: 'Kintsugi Marble Bust & Flora · Blender 5.0',
    caption:
      'Blender 5.0 原创雕塑建模与烘焙顶点 AO：卡拉拉大理石古典衣褶半身像、发光熔金金缮裂纹、悬浮镶金碎石块与环绕枝干山茶花雕塑，专为高级曲面笔触与排线 Look-Dev 打造。',
    cameraPos: [1.55, 2.55, 4.65],
    target: [-0.08, 2.22, 0.0],
    fov: 35,
  },
]

export const PASS_MODES = [
  { id: 'final', label: '最终合成' },
  { id: 'base', label: '原始 PBR' },
  { id: 'normal', label: '视图法线' },
  { id: 'depth', label: '线性深度' },
  { id: 'field', label: '张量流场 / 检边' },
]
