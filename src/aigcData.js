const BASE = import.meta.env.BASE_URL
const SINGLE = import.meta.env.VITE_SINGLE_FILE === '1'

export const home = SINGLE ? '#/' : './index.html'
export const playlog = SINGLE ? '#/playlog' : './game-experience.html'
export const stylizedLab = SINGLE ? '#/stylized-lab' : './stylized-lab.html'
export const section = id => SINGLE ? '#/aigc/' + id : '#' + id

export const art = {
  keeper: BASE + 'art/aigc/keeper.webp',
  wire: BASE + 'art/aigc/keeper-wire.webp',
  lantern: BASE + 'art/aigc/lantern.webp',
  wide: BASE + 'art/aigc/wide.webp',
  portrait: BASE + 'art/aigc/portrait.webp',
  source: BASE + 'art/aigc/mesh-source.webp',
  reduced: BASE + 'art/aigc/mesh-reduced.webp',
  textured: BASE + 'art/aigc/mesh-color.webp',
  icons: BASE + 'art/aigc/icons.webp',
  crowdBefore: BASE + 'art/aigc/actors-before.webp',
  crowdAfter: BASE + 'art/aigc/actors-after.webp',
  stage: BASE + 'art/leyuan-shadowplay.jpg',
}

export const renderPairs = [
  {
    title: '夜游画舫',
    shader: { question: 'Shader 实现 · 辐照度解码与非对称高度衰减', note: 'RGB 以平方根编码辐照度，Alpha 存储归一化光源高度。对光源上方和下方的垂直距离分别施加 1.42 和 0.78 的系数，再计算高斯衰减。', file: 'stylized_2d_post.gdshader · L182', code: "vec3 irr = raw.rgb * raw.rgb * baked_warm_max_irradiance;\nfloat light_y = baked_warm_height_min + raw.a * baked_warm_height_span;\nfloat dy = world_pos.y - light_y;\n// Lanterns illuminate floors/steps below more generously than high roofs above.\nfloat dy_eff = (dy > 0.0 ? dy * 1.42 : dy * 0.78) * baked_warm_inv_vfalloff;\nfloat v_att = exp(-(dy_eff * dy_eff));\nreturn irr * v_att;" },
    before: BASE + 'art/aigc/render-night-boat-before.jpg',
    after: BASE + 'art/aigc/render-night-boat-after.jpg',
    heading: '烘焙暖光的屏幕空间合成',
    text: '夜景中，灯笼自发光无法勾勒船楼的木构。我从深度缓冲重建世界坐标，按 XZ 平面采样预烘焙的暖光贴图，再根据光源与表面的高度差衰减辐照度，压低屋顶漏光，保留石阶反射的暖色。',
    tech: 'World Position Reconstruction · Irradiance Map',
  },
  {
    title: '日间主殿',
    shader: { question: 'Shader 实现 · 世界空间法线与面向调制', note: '用逆视图矩阵将法线变换到世界空间，沿 Y 轴区分顶面和底面，按 X、Z 分量差调节侧面对比度。最终将亮度系数限制在 0.72 至 1.13。', file: 'stylized_toon_common.gdshaderinc · L53', code: "vec3 wn = mat3(inv_view) * normal;\nfloat up_boost = smoothstep(0.45, 0.85, wn.y) * 0.07;\nfloat down_dim = smoothstep(0.45, 0.85, -wn.y) * 0.16;\nfloat side_contrast = (abs(wn.x) - abs(wn.z)) * 0.05;\nfloat facet_mod = clamp(1.0 + (up_boost - down_dim + side_contrast) * s2d_voxel_facet_strength, 0.72, 1.13);" },
    before: BASE + 'art/aigc/render-day-temple-before.jpg',
    after: BASE + 'art/aigc/render-day-temple-after.jpg',
    heading: '三阶赛璐璐着色与体素面向调制',
    text: '方向光用 Half-Lambert 与阴影衰减共同确定明暗边界。两组 smoothstep 将漫反射划分为阴影、中间调和受光区，再按世界空间法线调整顶面、侧面和檐底的明度，保留斗拱的结构层次。',
    tech: 'Cel Shading · Half-Lambert · World-Space Normal',
  },
  {
    title: '河岸商街',
    shader: { question: 'Shader 实现 · 深度权重与颜色权重', note: 'Forward+ 结合相邻像素的深度和颜色算权重，避免平滑越过栏杆边缘。Compatibility 跳过这一步，省去四次屏幕颜色采样和八次指数计算，仍保留空气透视。', file: 'stylized_2d_post.gdshader · L385', code: "float depth_sigma = max(d_c * 0.012, 0.25);\nfloat wl = sky_l ? 0.0 : exp(-abs(d_l - d_c) / depth_sigma) * exp(-dot(pl - pc, pl - pc) * 16.0);\nfloat wr = sky_r ? 0.0 : exp(-abs(d_r - d_c) / depth_sigma) * exp(-dot(pr - pc, pr - pc) * 16.0);\nfloat wu = sky_u ? 0.0 : exp(-abs(d_u - d_c) / depth_sigma) * exp(-dot(pu - pc, pu - pc) * 16.0);\nfloat wd = sky_d ? 0.0 : exp(-abs(d_d - d_c) / depth_sigma) * exp(-dot(pd - pc, pd - pc) * 16.0);" },
    before: BASE + 'art/aigc/render-day-boat-before.jpg',
    after: BASE + 'art/aigc/render-day-boat-after.jpg',
    heading: '远景双边滤波与空气透视',
    text: '远处瓦片形成高频噪点。Forward+ 路径用深度差和颜色差联合加权，平滑远景并保留栏杆边缘。WebGL 2 路径裁掉双边滤波，保留基于深度的空气透视，减少全屏后处理的纹理采样。',
    tech: 'Bilateral Filter · Atmospheric Perspective',
  },
  {
    title: '云海全景',
    shader: { question: 'Shader 实现 · 跨后端天空深度判定', note: 'Compatibility 的天空深度接近 1，Forward+ 则接近 0。将天空像素提前分流，检查云海边缘是否有多余的黑线。', file: 'stylized_2d_post.gdshader · L67', code: "bool is_sky_depth(float raw_depth) {\n#if CURRENT_RENDERER == RENDERER_COMPATIBILITY\n\treturn raw_depth >= 0.9999;\n#else\n\treturn raw_depth <= 0.0001;\n#endif\n}" },
    before: BASE + 'art/aigc/render-day-overview-before.jpg',
    after: BASE + 'art/aigc/render-day-overview-after.jpg',
    heading: '深度描边与跨后端适配',
    text: '高机位下，远景轮廓容易在天空边缘产生伪影。我按渲染后端分别判定天空深度，将天空像素排除在描边计算之外。静态阴影在 WebGL 2 路径采用对角线两点 PCF，减少阴影贴图采样。',
    tech: 'Depth Outline · Sky Mask · 2-Tap PCF',
  },
  {
    title: '夜色码头',
    shader: { question: 'Shader 实现 · 高亮区域的增益限制', note: '当最大颜色通道从 0.72 过渡到 1.02，暖光叠加量逐渐减少，最少保留 16%。同一机位同时检查石阶的可见性和灯芯的层次。', file: 'stylized_2d_post.gdshader · L261', code: "float highlight_guard = 1.0 - smoothstep(0.72, 1.02, max(perc_w.r, max(perc_w.g, perc_w.b))) * 0.84;" },
    before: BASE + 'art/aigc/render-night-temple-before.jpg',
    after: BASE + 'art/aigc/render-night-temple-after.jpg',
    heading: '自发光高光保护与昼夜插值',
    text: '暖光叠加容易造成自发光区域的颜色通道截断。我在感知颜色空间取最大通道值，构建高光保护遮罩，按昼夜权重插值暗部增益，提升码头台阶的可见性并保留灯芯细节。',
    tech: 'Highlight Mask · Day–Night Blending',
  },
  {
    title: '火绳枪',
    shader: { question: 'Shader 实现 · 半调网格的分辨率适配', note: '以 1080 像素高为基准缩放网格，单格下限为 3 像素。将屏幕坐标旋转 45° 后取单元内位置，控制墨点的排列。', file: 'stylized_weapon_comic_common.gdshaderinc · L28', code: "float cell = max(swc_halftone_cell_px * viewport_size.y / 1080.0, 3.0);\nvec2 p = frag_coord / cell;\np = vec2(p.x + p.y, p.y - p.x) * 0.70710678;\nvec2 f = fract(p) - 0.5;" },
    before: BASE + 'art/aigc/render-weapon-comic-before.jpg',
    after: BASE + 'art/aigc/render-weapon-comic-after.jpg',
    heading: '第一人称武器的半调网点与双色描边',
    text: '手持武器与背景木构的色相接近。我通过手持物遮罩限定作用范围，在屏幕空间生成旋转 45° 的半调网点，以青色和品红色错位轮廓强化前景剪影，避免影响 HUD。',
    tech: 'Screen-Space Halftone · Dual-Color Outline',
    initial: 68,
  },
]

export const gallery = [
  ['建筑街景', '河岸画舫', BASE + 'art/aigc/gallery-dock.jpg', '从河岸高处俯瞰画舫、拱桥与游人动线，检查水体配色、建筑描边和群像可读性。'],
  ['景观与地图', '宝塔与摩天轮', BASE + 'art/aigc/gallery-pagoda-wheel.jpg', '抬头望向摩天轮亮圈与重檐宝塔两处地标，天灯沿纵深分布拉开空间距离。'],
  ['建筑街景', '皮影戏楼', art.stage, '暖色灯光集中在戏台和门口，二层木构与后方远景逐渐淡下去。'],
  ['景观与地图', '浮岛俯瞰', BASE + 'art/aigc/gallery-overview.jpg', '高空斜视角检视整座浮空岛屿的河道中轴、悬崖瀑布与云海边界。'],
  ['建筑街景', '重檐主殿', BASE + 'art/leyuan-hall.jpg', '沿石阶观察檐底阴影与串灯亮度，检验门廊在背光时是否清晰。'],
  ['建筑街景', '商铺长廊', BASE + 'art/aigc/gallery-shop.jpg', '贴近街面观察青瓦飞檐、垂幔木架与摊主角色在实机光照下的材质统一性。'],
  ['建筑街景', '暮色长街', BASE + 'art/aigc/gallery-avenue.jpg', '石阶引导游客走向商铺，左侧拱桥和河岸给主路留出了视野。'],
  ['景观与地图', '采石工坊', BASE + 'art/aigc/gallery-quarry.jpg', '矿坑内用加法混合模拟光束，沿铁轨、矿车与晶簇组织画面亮度。'],
  ['景观与地图', '石拱桥', BASE + 'art/leyuan-bridge.jpg', '桥拱既连接两岸动线，也框住了玩家沿河行进时的视野。'],
  ['景观与地图', '日间林场', BASE + 'art/leyuan-forest.jpg', '用草阶和木栅栏围出采集区域，地表和木料采用程序化贴图。'],
  ['建筑街景', '河岸回廊', BASE + 'art/aigc/gallery-canal.jpg', '用近处的木栏、中景的商街和远处的屋顶检查河岸的空间层次。'],
  ['景观与地图', '林场俯瞰', BASE + 'art/aigc/gallery-forest-top.jpg', '从高处检查树群密度、林间空地和采集路线之间的关系。'],
].map(([cat, title, src, caption]) => ({ cat, title, src, caption }))

export const studies = [
  {
    title: '像素河面',
    heading: '84 个材质面的 Uniform 同步',
    image: BASE + 'art/aigc/river.webp',
    alt: '主园石桥与河面实机',
    body: '我把流向、流速、步进频率和泡沫宽度集中到 Godot 的 Inspector。拖动常用参数只更新 uniform，避免重建河道。移除控制器时恢复原材质。',
    result: '在 1000 × 720 的固定机位下，开关水面效果前后，Forward+ 均为 110 次绘制，Compatibility 均为 116 次。',
    source: 'voxel_rebirth_material.gd',
  },
  {
    title: '道具图标',
    heading: '正交渲染与 RGBA 批量导出',
    image: art.icons,
    alt: '上排为三维道具渲染，下排为像素图标',
    body: '先在 Godot 的独立视口里逐个渲染武器，再把结果和像素图标放在一起。缩到背包尺寸后，弹弓的弓臂和枪托最容易消失，所以我用深色轮廓保留剪影。新道具可以复用同一组机位和光照。',
    source: 'render_item_icon_models.gd',
  },
  {
    title: '游客配色',
    heading: '48 个角色的服饰色板校验',
    image: art.crowdAfter,
    before: art.crowdBefore,
    alt: '48 名游客服装试色',
    body: '把 48 名游客排成八列，固定相机和光照，只改服饰色板。这样可以逐排检查相邻角色的撞色，再回到主街观察人群和建筑是否容易区分。',
    source: 'daytime_crowd.gdshader',
  },
  {
    title: '采石光束',
    image: BASE + 'art/aigc/gallery-quarry.jpg',
    alt: '采石工坊与斜射体积光束实机',
    body: 'WebGL 2 路径以 Unshaded 材质和加法混合模拟局部体积光。根据视线与法线的点积及高度区间控制光柱边缘衰减，保留矿车和晶簇的剪影。',
    source: 'quarry_light_shaft.gdshader',
  },
]

export const moreWork = [
  { name: 'My Campus L.I.F.E.', text: 'AI 辅助的像素校园叙事 · 实机视频', href: 'https://www.bilibili.com/video/BV1UhbV68EYF/', image: BASE + 'art/campus-world-2d.jpg' },
  { name: '五行墨灵', text: 'AI 美术协作与交互设计 · 实机视频', href: 'https://www.bilibili.com/video/BV1RPeP6REna/', image: BASE + 'art/wuxing-world-2d.jpg' },
  { name: '梦的末班车', text: 'Game Jam 原型开发 · TapTap', href: 'https://www.taptap.cn/app/956025', image: BASE + 'art/dream-train-2d.jpg' },
]

export const snippets = [
  { title: '跨平台描边', file: 'script/rendering/stylized_2d_post.gdshader', text: '先区分渲染后端的天空深度值，天空像素就可以跳过后续的轮廓采样。', code: "bool is_sky_depth(float raw_depth) {\n#if CURRENT_RENDERER == RENDERER_COMPATIBILITY\n\treturn raw_depth >= 0.9999;\n#else\n\treturn raw_depth <= 0.0001;\n#endif\n}" },
  { title: '动作校验', file: 'tools/prepare_interaction_character_model.mjs', text: '按同一时间采样原始与输出动作。除了模型大小，还要检查关节变换有没有发生偏移。', code: "for (const time of [0, expected.duration * 0.25, expected.duration * 0.5,\n  expected.duration * 0.75, expected.duration]) {\n  const a = sample(track, time), b = sample(actual, time);\n  const sign = track.path === 'rotation' && a.reduce((sum, value, axis) => sum + value * b[axis], 0) < 0 ? -1 : 1;\n  for (let axis = 0; axis < a.length; axis++) {\n    maxAnimationSampleDifference = Math.max(maxAnimationSampleDifference, Math.abs(a[axis] - b[axis] * sign));\n  }\n}" },
  { title: 'Web 着色器预热', file: 'tools/update_park_shaders.js', text: '整理菜单和夜战采集到的着色器，检查顶点与片元配对，排除已经不用的聚光灯变体。', code: "function hasObsoleteSpotlights(pair, where) {\n    pair.forEach((source, i) => {\n        const valid = typeof source === 'string' && /^#version 300 es\\r?\\n/.test(source)\n            && /\\bvoid\\s+main\\s*\\(/.test(source) && isVertex(source) === (i === 0);\n        assert(valid, where + ' invalid ' + (i ? 'fragment' : 'vertex') + ' source');\n    });\n    // Match the park lighting rules in test_web_night_shader_warmup.js.\n    return pair.some(source => /^#define DISABLE_LIGHTMAP$/m.test(source)\n        && !/^#define DISABLE_LIGHTING$/m.test(source) && !/^#define DISABLE_LIGHT_SPOT$/m.test(source));\n}" },
]
