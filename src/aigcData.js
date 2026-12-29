import { duskArt } from './duskArt.js'

const BASE = import.meta.env.BASE_URL
const SINGLE = import.meta.env.VITE_SINGLE_FILE === '1'

export const home = SINGLE ? '#/' : './index.html'
export const playlog = SINGLE ? '#/playlog' : './game-experience.html'
export const stylizedLab = SINGLE ? '#/stylized-lab' : './stylized-lab.html'
export const section = id => SINGLE ? '#/aigc/' + id : '#' + id

export const documentary = {
  bvid: 'BV1RfSFziE7T',
  href: 'https://www.bilibili.com/video/BV1RfSFziE7T/',
  embed: 'https://player.bilibili.com/player.html?bvid=BV1RfSFziE7T&page=1&high_quality=1&danmaku=0&autoplay=1',
  title: '《游园拾影》创作纪实',
  poster: duskArt.shadowplay,
}

export const art = {
  keeper: BASE + 'art/aigc/keeper.webp?v=wave3',
  wire: BASE + 'art/aigc/keeper-wire.webp?v=wave3',
  lantern: BASE + 'art/aigc/lantern.webp',
  wide: BASE + 'art/aigc/wide.webp',
  portrait: BASE + 'art/aigc/portrait.webp',
  source: BASE + 'art/aigc/mesh-source.webp',
  reduced: BASE + 'art/aigc/mesh-reduced.webp?v=quad2',
  textured: BASE + 'art/aigc/mesh-color.webp?v=quad2',
  icons: BASE + 'art/aigc/icons.webp',
  crowdBefore: BASE + 'art/aigc/actors-before.webp',
  crowdAfter: BASE + 'art/aigc/actors-after.webp',
  stage: duskArt.shadowplay,
}

export const renderPairs = [
  {
    title: '重檐主殿',
    shader: { question: 'Shader 实现 · 世界空间法线与面向调制', note: '用逆视图矩阵将法线变换到世界空间，沿 Y 轴区分顶面和底面，按 X、Z 分量差调节侧面对比度。最终将亮度系数限制在 0.72 至 1.13。', file: 'stylized_toon_common.gdshaderinc · L53', code: "vec3 wn = mat3(inv_view) * normal;\nfloat up_boost = smoothstep(0.45, 0.85, wn.y) * 0.07;\nfloat down_dim = smoothstep(0.45, 0.85, -wn.y) * 0.16;\nfloat side_contrast = (abs(wn.x) - abs(wn.z)) * 0.05;\nfloat facet_mod = clamp(1.0 + (up_boost - down_dim + side_contrast) * s2d_voxel_facet_strength, 0.72, 1.13);" },
    before: BASE + 'art/aigc/render-hall-before.jpg?v=dusk3',
    after: duskArt.hall,
    heading: '三阶赛璐璐着色与斗拱面向调制',
    text: '默认光照下，主殿深色木构与檐底斗拱容易糊成一片，台阶冷影偏硬。开启风格化渲染与暮色氛围后，方向光通过 Half-Lambert 分阶着色，配合世界空间法线调制拉开顶面、侧面与檐底明度，让飞檐和殿内金佛轮廓清晰可读。',
    tech: 'Cel Shading · World-Space Normal · Filmic Tone',
  },
  {
    title: '皮影戏楼',
    shader: { question: 'Shader 实现 · 辐照度解码与非对称高度衰减', note: 'RGB 以平方根编码辐照度，Alpha 存储归一化光源高度。对光源上方和下方的垂直距离分别施加 1.42 和 0.78 的系数，再计算高斯衰减。', file: 'stylized_2d_post.gdshader · L182', code: "vec3 irr = raw.rgb * raw.rgb * baked_warm_max_irradiance;\nfloat light_y = baked_warm_height_min + raw.a * baked_warm_height_span;\nfloat dy = world_pos.y - light_y;\n// Lanterns illuminate floors/steps below more generously than high roofs above.\nfloat dy_eff = (dy > 0.0 ? dy * 1.42 : dy * 0.78) * baked_warm_inv_vfalloff;\nfloat v_att = exp(-(dy_eff * dy_eff));\nreturn irr * v_att;" },
    before: BASE + 'art/aigc/render-shadowplay-before.jpg?v=dusk3',
    after: duskArt.shadowplay,
    heading: '烘焙暖光合成与空气透视分离',
    text: '关闭后处理时，远景亭台和前景戏楼对比度相近，牌匾下方阴影偏死。开启后在屏幕空间叠加预烘焙暖光与距离雾，把视觉重心收拢到皮影戏幕和门口摊位，背景建筑柔和退后。',
    tech: 'Irradiance Map · Atmospheric Perspective · Depth Outline',
  },
  {
    title: '商铺长廊',
    shader: { question: 'Shader 实现 · 深度权重与颜色权重', note: 'Forward+ 结合相邻像素的深度和颜色算权重，避免平滑越过栏杆边缘。Compatibility 跳过这一步，省去四次屏幕颜色采样和八次指数计算，仍保留空气透视。', file: 'stylized_2d_post.gdshader · L385', code: "float depth_sigma = max(d_c * 0.012, 0.25);\nfloat wl = sky_l ? 0.0 : exp(-abs(d_l - d_c) / depth_sigma) * exp(-dot(pl - pc, pl - pc) * 16.0);\nfloat wr = sky_r ? 0.0 : exp(-abs(d_r - d_c) / depth_sigma) * exp(-dot(pr - pc, pr - pc) * 16.0);\nfloat wu = sky_u ? 0.0 : exp(-abs(d_u - d_c) / depth_sigma) * exp(-dot(pu - pc, pu - pc) * 16.0);\nfloat wd = sky_d ? 0.0 : exp(-abs(d_d - d_c) / depth_sigma) * exp(-dot(pd - pc, pd - pc) * 16.0);" },
    before: BASE + 'art/aigc/render-shop-before.jpg?v=dusk3',
    after: BASE + 'art/aigc/render-shop-after.jpg?v=dusk3',
    heading: '日间背光提亮与深度描边',
    text: '日间同基础光照下的纯风格化管线开关对比（全场景仅新增 +1 Draw Call）。关闭时屋瓦偏灰、廊下货架与摊主陷入生硬暗影；开启后以分阶着色和细墨线勾勒屋檐、垂幔与摊位层次，保留明快的体素插画质感。',
    tech: 'NPR Toggle (+1 DC) · Depth Outline · Cel Shading',
  },
  {
    title: '石拱桥',
    shader: { question: 'Shader 实现 · 高亮区域的增益限制', note: '当最大颜色通道从 0.72 过渡到 1.02，暖光叠加量逐渐减少，最少保留 16%。同一机位同时检查桥身木构的可见性和灯笼的层次。', file: 'stylized_2d_post.gdshader · L261', code: "float highlight_guard = 1.0 - smoothstep(0.72, 1.02, max(perc_w.r, max(perc_w.g, perc_w.b))) * 0.84;" },
    before: BASE + 'art/aigc/render-bridge-before.jpg?v=dusk3',
    after: duskArt.bridge,
    heading: '高光保护与桥洞暖色反光',
    text: '原始渲染中，逆光下的木护栏与桥拱阴影发黑，画面层次偏沉。开启风格化渲染与暮色后处理后，桥身栏杆恢复温润木色，高光保护遮罩避免串灯过曝截断，空气透视与深度描边突出前景石桥层次。',
    tech: 'Highlight Mask · Warm Bounce · Sky-Safe Outline',
  },
  {
    title: '日间林场',
    shader: { question: 'Shader 实现 · 跨后端天空深度判定', note: 'Compatibility 的天空深度接近 1，Forward+ 则接近 0。将天空像素提前分流，避免云层与山脊边缘产生多余的黑线。', file: 'stylized_2d_post.gdshader · L67', code: "bool is_sky_depth(float raw_depth) {\n#if CURRENT_RENDERER == RENDERER_COMPATIBILITY\n\treturn raw_depth >= 0.9999;\n#else\n\treturn raw_depth <= 0.0001;\n#endif\n}" },
    before: BASE + 'art/aigc/render-forest-before.jpg',
    after: BASE + 'art/aigc/render-forest-after.jpg',
    heading: '远山空气透视与林间光束',
    text: '默认渲染下，远景山体呈沉重暗灰色，体素树冠明暗生硬。开启风格化着色与体积光氛围后，远山融入清透青绿空气透视，树冠按法线分面提亮，并排除天空深度像素防止云层边缘出现描边伪影。',
    tech: 'Sky Depth Mask · Atmospheric Haze · Volumetric Shafts',
  },
]

export const uiPairs = [
  {
    title: '对话气泡',
    before: BASE + 'art/aigc/ui-dialogue-before.jpg?v=celadon2',
    after: BASE + 'art/aigc/ui-dialogue-after.jpg?v=celadon2',
    heading: '从暗色字幕条到青瓷描边波浪气泡',
    tech: '手绘变宽青瓷描边 (#8FB9A8) · 波浪云朵气泡 · 描边名牌与选项卡',
    text: '我用贝塞尔曲线绘制气泡轮廓，让描边沿边缘自然变宽、收细。说话人用独立名牌标识，任务选项直接显示要交付的物品图标。',
  },
  {
    title: '局内 HUD',
    before: BASE + 'art/aigc/ui-hud-before.jpg?v=celadon2',
    after: BASE + 'art/aigc/ui-hud-after.jpg?v=celadon2',
    heading: '从硬边金框条到青瓷描边纸片控件',
    tech: 'PaperOrganicStyleBox 变宽描边 · 血条与梦髓卡 · 独立 Q/Z 法术栏',
    text: '我把生命值与昼夜倒计时放在左上角，梦髓保留在右上角。底部将 Q、Z 法术槽与道具栏分开，用同一套青瓷描边区分每组信息。',
  },
  {
    title: '物品栏',
    before: BASE + 'art/aigc/ui-inventory-before.jpg?v=celadon2',
    after: BASE + 'art/aigc/ui-inventory-after.jpg?v=celadon2',
    heading: '物品分类与详情联动',
    tech: '变宽描边 · 五类标签筛选 · 独立详情卡',
    text: '保留 32 格物品栏，增加分类筛选。选中物品后，右侧同步显示图标、数量和用途。外框用粗描边勾出整页，内框用细线区分物品和详情。',
  },
  {
    title: '许愿牌',
    before: BASE + 'art/aigc/ui-quest-before.jpg?v=celadon2',
    after: BASE + 'art/aigc/ui-quest-after.jpg?v=celadon2',
    heading: '从暗底线框清单到绿边手绘卡片',
    tech: '浅米叶纹底纸 · 青绿手绘卡框 · 状态筛选药丸与像素图标',
    text: '许愿牌按委托状态筛选，玩家可以直接找到可结算的任务。每张卡用青绿描边划分范围，右上角显示任务图标，选中时整张卡变为暖黄色。',
  },
  {
    title: '游园设置',
    before: BASE + 'art/aigc/ui-settings-before.jpg?v=celadon2',
    after: BASE + 'art/aigc/ui-settings-after.jpg?v=celadon2',
    heading: '从硬边工具框到柔和纸面控件',
    tech: '手剪奶油纸卡 · 森林绿圆滑滑杆 · 鹅黄药丸按钮',
    text: '我将音频和操作分组，分开调节主音量、音乐和音效。青瓷描边沿纸面轮廓起伏，滑杆右侧对齐数值，法术按键可直接改绑。',
  },
]

export const gallery = [
  ['建筑街景', '河岸画舫', BASE + 'art/aigc/gallery-dock.jpg', '从河岸高处俯瞰画舫、拱桥与游人动线，检查水体配色、建筑描边和群像可读性。'],
  ['景观与地图', '宝塔与摩天轮', BASE + 'art/aigc/gallery-pagoda-wheel.jpg?v=dusk3', '抬头望向摩天轮亮圈与重檐宝塔两处地标，天灯沿纵深分布拉开空间距离。'],
  ['建筑街景', '皮影戏楼', art.stage, '暖色灯光集中在戏台和门口，二层木构与后方远景逐渐淡下去。'],
  ['景观与地图', '浮岛俯瞰', BASE + 'art/aigc/gallery-overview.jpg', '高空斜视角检视整座浮空岛屿的河道中轴、悬崖瀑布与云海边界。'],
  ['建筑街景', '重檐主殿', duskArt.hall, '沿石阶观察檐底阴影与串灯亮度，检验门廊在背光时是否清晰。'],
  ['建筑街景', '商铺长廊', BASE + 'art/aigc/gallery-shop.jpg', '贴近街面观察青瓦飞檐、垂幔木架与摊主角色在实机光照下的材质统一性。'],
  ['建筑街景', '暮色长街', BASE + 'art/aigc/gallery-avenue.jpg?v=dusk3', '沿主路看向重檐大殿，桥栏、串灯和远处的塔尖构成三层景深。'],
  ['景观与地图', '采石工坊', BASE + 'art/aigc/gallery-quarry.jpg', '矿坑内用加法混合模拟光束，沿铁轨、矿车与晶簇组织画面亮度。'],
  ['景观与地图', '石拱桥', duskArt.bridge, '桥拱既连接两岸动线，也框住了玩家沿河行进时的视野。'],
  ['景观与地图', '日间林场', BASE + 'art/leyuan-forest.jpg', '用草阶和木栅栏围出采集区域，地表和木料采用程序化贴图。'],
  ['建筑街景', '河岸回廊', BASE + 'art/aigc/gallery-canal.jpg?v=dusk3', '以近处的木栏和灯笼为前景，对照河道两侧的屋顶与远处殿宇的明暗关系。'],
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
