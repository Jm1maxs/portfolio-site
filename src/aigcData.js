const BASE = import.meta.env.BASE_URL
const SINGLE = import.meta.env.VITE_SINGLE_FILE === '1'

export const home = SINGLE ? '#/' : './index.html'
export const playlog = SINGLE ? '#/playlog' : './game-experience.html'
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
    before: BASE + 'art/aigc/render-night-boat-before.jpg',
    after: BASE + 'art/aigc/render-night-boat-after.jpg',
    heading: '让灯光落在船楼和石路上',
    text: '原先只有灯笼本身发亮，船楼的木构几乎融进夜色。我把建筑周围的暖光烘焙成一张贴图，按世界坐标和高度叠加到场景里。远处保留冷蓝，玩家能沿着光认出河岸。',
    tech: '暖光烘焙 · 高光保护 · 深度描边',
  },
  {
    title: '日间园门',
    before: BASE + 'art/aigc/render-day-gate-before.jpg',
    after: BASE + 'art/aigc/render-day-gate-after.jpg',
    heading: '在明暗交界处保留斗拱的层次',
    text: '斗拱的细小方块容易在背光面连成一片。我把日光分成三阶，再按顶面、侧面和底面的朝向调整颜色。抬头看檐底时，木梁之间仍然有清楚的轮廓。',
    tech: '三阶赛璐璐 · 世界空间法线 · 细墨线',
  },
  {
    title: '河岸商街',
    before: BASE + 'art/aigc/render-day-boat-before.jpg',
    after: BASE + 'art/aigc/render-day-boat-after.jpg',
    heading: '让近处的画舫和远处的宝塔分开',
    text: '镜头沿河望过去，远处密集的瓦片会挤成深色碎点。我根据深度逐渐合并远景色块，让朝上的屋面接住天光，近处的栏杆和游客仍保持清晰。',
    tech: '双边平滑 · 屋面提亮 · 空气透视',
  },
  {
    title: '云海全景',
    before: BASE + 'art/aigc/render-day-overview-before.jpg',
    after: BASE + 'art/aigc/render-day-overview-after.jpg',
    heading: '从高处看清整座园区',
    text: '高机位下，屋顶、广场和云海占据了大部分画面。屋面用偏冷的天光拉开层次，石砖保留暖色日照。后处理识别到天空就跳过描边，避免云层出现杂线。',
    tech: '天空深度判断 · 静态阴影烘焙 · 色调控制',
  },
  {
    title: '夜间牌楼',
    before: BASE + 'art/aigc/render-night-gate-before.jpg',
    after: BASE + 'art/aigc/render-night-gate-after.jpg',
    heading: '提亮门廊，留住灯芯的细节',
    text: '夜里找路需要看清台阶，但整体提亮又会让红灯笼发白。我用暖光贴图抬高门廊暗部，在高亮处逐渐减小增益，让灯芯和周边光晕有不同的亮度。',
    tech: '夜间二阶光照 · 高光压缩 · 昼夜插值',
  },
  {
    title: '火绳枪',
    before: BASE + 'art/aigc/render-weapon-comic-before.jpg',
    after: BASE + 'art/aigc/render-weapon-comic-after.jpg',
    heading: '把手里的武器从街景里分离出来',
    text: '武器和远处的木构会在快速转身时叠在一起。我在手持物上加了 45° 半调网点和青色、品红色的错位轮廓。网点尺寸跟随分辨率变化，界面文字保持清晰。',
    tech: '手持物遮罩 · 漫画网点 · 双色轮廓',
    initial: 68,
  },
]

export const gallery = [
  ['法术', '定影照', BASE + 'art/aigc/gallery-vfx-shadow.jpg', '把皮影戏的幕布变成战斗提示。金色幕框随敌人体型缩放，墨色剪影标记被定身的目标。3.5 秒内的下一击造成双倍伤害，随后剪影破碎。'],
  ['场景', '宝塔与摩天轮', BASE + 'art/aigc/gallery-pagoda-wheel.jpg', '从园门抬头看，摩天轮的亮圈和宝塔的层檐形成两处地标。天灯沿纵深分布，让人看出两座建筑的距离。'],
  ['法术', '陨火术', BASE + 'art/aigc/gallery-vfx-meteor.jpg', '地面的环形预警先交代落点，随后用体素拖尾指明陨火的来向。'],
  ['场景', '皮影戏楼', art.stage, '暖色灯光集中在戏台和门口，二层木构与后方远景逐渐淡下去。'],
  ['法术', '裂隙坍缩', BASE + 'art/aigc/gallery-vfx-rift.jpg', '用青紫色的聚拢与爆裂区分技能的两个阶段。体素碎块的运动方向跟随力的变化。'],
  ['法术', '剪纸成兵', BASE + 'art/aigc/gallery-vfx-paper.jpg', '三名纸卒守在灯前，暖红的纸焰和折纸轮廓让它们在暗色敌群中容易辨认。'],
  ['场景', '暮色长街', BASE + 'art/aigc/gallery-avenue.jpg', '石阶引导游客走向商铺，左侧拱桥和河岸给主路留出了视野。'],
  ['场景', '河岸回廊', BASE + 'art/aigc/gallery-canal.jpg', '用近处的木栏、中景的商街和远处的屋顶检查河岸的空间层次。'],
  ['场景', '重檐主殿', BASE + 'art/leyuan-hall.jpg', '沿石阶观察檐底阴影与串灯亮度，检验门廊在背光时是否清晰。'],
  ['场景', '石拱桥', BASE + 'art/leyuan-bridge.jpg', '桥拱既连接园区两岸，也框住了玩家沿河行进时的视野。'],
  ['场景', '日间林场', BASE + 'art/leyuan-forest.jpg', '用草阶和木栅栏围出采集区域，地表和木料采用程序化贴图。'],
  ['场景', '林场俯瞰', BASE + 'art/aigc/gallery-forest-top.jpg', '从高处检查树群密度、林间空地和采集路线之间的关系。'],
  ['战斗', '火绳枪守夜', BASE + 'art/aigc/gallery-combat-musket.jpg', '保留第一人称界面，观察武器、波次、灯的耐久与小地图在夜战里的视觉层级。'],
  ['海报', '兵器谱', BASE + 'art/aigc/gallery-art-weapons.jpg', '《游园拾影》武器海报。六款武器沿用相同的版式，通过剪影和配色区分。'],
  ['海报', '武器与法术录', BASE + 'art/aigc/gallery-art-featured.jpg', '用书法标题、动势和背景明暗区分陨火术、裂隙坍缩与纸鸢乘风。'],
  ['海报', '防御装置与道具', BASE + 'art/aigc/gallery-art-props.jpg', '道具宣传图，集中展示连弩、烟花和落雷塔等装置的形态。'],
].map(([cat, title, src, caption]) => ({ cat, title, src, caption }))

export const studies = [
  {
    title: '像素河面',
    image: BASE + 'art/aigc/river.webp',
    alt: '主园石桥与河面实机',
    body: '原河道由 21 块网格组成，没有可滚动的 UV。我把流速、泡沫宽度与闪光密度做成美术可调的参数。AI 辅助编写着色器和测试，我检查桥下水线与河口动画。默认模式复用原有绘制通道。',
    result: '在 1000 × 720 的固定机位下，开关水面效果前后，Forward+ 均为 110 次绘制，Compatibility 均为 116 次。',
    source: 'voxel_rebirth_material.gd',
  },
  {
    title: '道具图标',
    image: art.icons,
    alt: '上排为三维道具渲染，下排为像素图标',
    body: '先在 Godot 的独立视口里逐个渲染武器，再把结果和像素图标放在一起。缩到背包尺寸后，弹弓的弓臂和枪托最容易消失，所以我用深色轮廓保留剪影。新道具可以复用同一组机位和光照。',
    source: 'render_item_icon_models.gd',
  },
  {
    title: '游客配色',
    image: art.crowdAfter,
    before: art.crowdBefore,
    alt: '48 名游客服装试色',
    body: '把 48 名游客排成八列，固定相机和光照，只改服饰色板。这样可以逐排检查相邻角色的撞色，再回到主街观察人群和建筑是否容易区分。',
    source: 'daytime_crowd.gdshader',
  },
  {
    title: '战斗反馈',
    image: gallery[0].src,
    alt: '被定影照定身的敌群与戏幕框',
    body: '先规定哪些敌人能被定住，再让戏幕跟随实际命中结果出现。我用金色幕框标记目标，按敌人体型调节高度和宽度。光束由复用的 MultiMesh 批量绘制，无需为每束光增加动态光源。',
    source: 'shadow_freeze_beam.gd',
  },
]

export const moreWork = [
  { name: '代号：乐园', text: '昼夜守灯与建造系统', href: SINGLE ? '#project-daihao-leyuan' : './index.html#project-daihao-leyuan', image: BASE + 'art/leyuan-hall.jpg' },
  { name: 'My Campus L.I.F.E.', text: 'AI 辅助的像素校园叙事 · 实机视频', href: 'https://www.bilibili.com/video/BV1UhbV68EYF/', image: BASE + 'art/campus-world-2d.jpg' },
  { name: '五行墨灵', text: 'AI 美术协作与交互设计 · 实机视频', href: 'https://www.bilibili.com/video/BV1RPeP6REna/', image: BASE + 'art/wuxing-world-2d.jpg' },
  { name: '梦的末班车', text: 'Game Jam 原型开发 · TapTap', href: 'https://www.taptap.cn/app/956025', image: BASE + 'art/dream-train-2d.jpg' },
]

export const snippets = [
  { title: '跨平台描边', file: 'script/rendering/stylized_2d_post.gdshader', text: '先区分渲染后端的天空深度值，天空像素就可以跳过后续的轮廓采样。', code: "bool is_sky_depth(float raw_depth) {\n#if CURRENT_RENDERER == RENDERER_COMPATIBILITY\n\treturn raw_depth >= 0.9999;\n#else\n\treturn raw_depth <= 0.0001;\n#endif\n}" },
  { title: '动作校验', file: 'tools/prepare_interaction_character_model.mjs', text: '按同一时间采样原始与输出动作。除了模型大小，还要检查关节变换有没有发生偏移。', code: "for (const time of [0, expected.duration * 0.25, expected.duration * 0.5,\n  expected.duration * 0.75, expected.duration]) {\n  const a = sample(track, time), b = sample(actual, time);\n  const sign = track.path === 'rotation' && a.reduce((sum, value, axis) => sum + value * b[axis], 0) < 0 ? -1 : 1;\n  for (let axis = 0; axis < a.length; axis++) {\n    maxAnimationSampleDifference = Math.max(maxAnimationSampleDifference, Math.abs(a[axis] - b[axis] * sign));\n  }\n}" },
  { title: 'Web 着色器预热', file: 'tools/update_park_shaders.js', text: '整理菜单和夜战采集到的着色器，检查顶点与片元配对，排除已经不用的聚光灯变体。', code: "function hasObsoleteSpotlights(pair, where) {\n    pair.forEach((source, i) => {\n        const valid = typeof source === 'string' && /^#version 300 es\\r?\\n/.test(source)\n            && /\\bvoid\\s+main\\s*\\(/.test(source) && isVertex(source) === (i === 0);\n        assert(valid, where + ' invalid ' + (i ? 'fragment' : 'vertex') + ' source');\n    });\n    // Match the park lighting rules in test_web_night_shader_warmup.js.\n    return pair.some(source => /^#define DISABLE_LIGHTMAP$/m.test(source)\n        && !/^#define DISABLE_LIGHTING$/m.test(source) && !/^#define DISABLE_LIGHT_SPOT$/m.test(source));\n}" },
]
