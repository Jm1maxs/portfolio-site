const BASE = import.meta.env.BASE_URL

export const aigcProfile = {
  name: '计铭一',
  email: '3267732998@qq.com',
  education: '中国矿业大学（211）· 环境设计',
}

export const leyuanHeroScenes = [
  {
    id: 'shadowplay',
    label: '皮影戏楼 · 暮色实机',
    tag: '非遗视觉定调 · 暖光戏台与天灯氛围',
    src: BASE + 'art/leyuan-shadowplay.jpg',
    caption: '《代号：乐园》Godot 4.7 实机：皮影戏楼立面比例、暖色光源分层与远景重檐阁楼景深控制。',
  },
  {
    id: 'hall',
    label: '重檐主殿 · 营造与光影',
    tag: '传统斗拱结构 · 体积暖光与石阶构图',
    src: BASE + 'art/leyuan-hall.jpg',
    caption: '重檐殿宇空间尺度与串灯暖光实机表现，结合环境设计专业背景把控体块节奏与材质反差。',
  },
  {
    id: 'bridge',
    label: '游园拱桥 · 水体与动线',
    tag: '主园空间动线 · 天灯粒子与河道视线引导',
    src: BASE + 'art/leyuan-bridge.jpg',
    caption: '以木石拱桥衔接主园功能区，结合暮色天空盒与水面反射构建清晰可漫游的 3D 地编动线。',
  },
  {
    id: 'pagoda',
    label: '宝塔摩天轮 · 园门远景',
    tag: '4K 实机取景 · 蓝调暮色与垂直天际线',
    src: BASE + 'art/aigc/gallery-pagoda-wheel.jpg',
    caption: '《代号：乐园》4K 实机取景：以发光摩天轮与重檐宝塔组成园区视觉地标，叠加飘浮天灯强化空间纵深。',
  },
  {
    id: 'forest',
    label: '日间林场 · 体积光地编',
    tag: '三图资源生态 · 丁达尔光束与地形起伏',
    src: BASE + 'art/leyuan-forest.jpg',
    caption: '林场采集场景实时日光表现，通过分层地形、木栅栏引导与程序化树皮/草地贴图增强场景层次。',
  },
  {
    id: 'shadow-vfx',
    label: '定影照 · 皮影法术特效',
    tag: '夜间实战 VFX · 金色戏幕定身与光影对比',
    src: BASE + 'art/aigc/gallery-vfx-shadow.jpg',
    caption: '以非遗皮影白幕为视觉原型的「定影照」法术实机：金色幕框在夜色广场中瞬间定格敌群，兼顾辨识度与氛围。',
  },
]

export const leyuanGalleryCategories = [
  { id: 'all', label: '全部实机与美术 (12)' },
  { id: 'scene', label: '场景光影与地编 (4)' },
  { id: 'vfx', label: '夜战与法术特效 (5)' },
  { id: 'poster', label: '兵器谱与美术海报 (3)' },
]

export const leyuanGalleryItems = [
  {
    id: 'pagoda-wheel',
    cat: 'scene',
    catLabel: '场景光影 · 4K 实机',
    title: '园门牌楼与发光宝塔摩天轮',
    caption: '4K 实机取景，将传统楼阁屋檐与发光摩天轮叠合成中式奇幻园区地标，验证远景轮廓与天空盒融合度。',
    src: BASE + 'art/aigc/gallery-pagoda-wheel.jpg',
  },
  {
    id: 'avenue',
    cat: 'scene',
    catLabel: '地编动线 · 4K 实机',
    title: '暮色主园商业长街与游人动线',
    caption: '左侧拱桥水岸衔接右侧木构摊铺，通过暖灯商铺、石阶高差与游客 NPC 密度营造可漫游的游园烟火气。',
    src: BASE + 'art/aigc/gallery-avenue.jpg',
  },
  {
    id: 'canal',
    cat: 'scene',
    catLabel: '空间透视 · 4K 实机',
    title: '河岸回廊与远景宝塔天际线',
    caption: '利用近景木栏遮挡、中景商街与远景重檐殿宇建立三层景深透视，检验地编体量比例与暖冷光对比。',
    src: BASE + 'art/aigc/gallery-canal.jpg',
  },
  {
    id: 'forest-top',
    cat: 'scene',
    catLabel: '资源地图 · 4K 实机',
    title: '日间林场高空俯瞰与地形分区',
    caption: '林场资源图鸟瞰实机：分层草阶、木栏采集区、林间空地与白桦/橡树群落分布清晰，兼顾辨识与碰撞通行。',
    src: BASE + 'art/aigc/gallery-forest-top.jpg',
  },
  {
    id: 'vfx-shadow',
    cat: 'vfx',
    catLabel: '法术特效 · 无 HUD 实机',
    title: '法术 · 定影照（皮影幕框定身）',
    caption: '将皮影戏白幕与竹竿骨架转译为引擎实时控制法术，金色线框与高亮光幕在暗夜场景中形成极强视觉锚点。',
    src: BASE + 'art/aigc/gallery-vfx-shadow.jpg',
  },
  {
    id: 'vfx-meteor',
    cat: 'vfx',
    catLabel: '法术特效 · 无 HUD 实机',
    title: '法术 · 陨火术（陨火天降落点）',
    caption: '多段拖尾体素陨火配地面环形预警光圈，实机兼顾高爽感范围爆发视觉与清晰的落点空间提示。',
    src: BASE + 'art/aigc/gallery-vfx-meteor.jpg',
  },
  {
    id: 'vfx-rift',
    cat: 'vfx',
    catLabel: '法术特效 · 无 HUD 实机',
    title: '法术 · 裂隙坍缩（虚空爆裂与体素碎块）',
    caption: '青紫撞色虚空爆裂粒子搭配物理抛洒的体素碎块，在暗调广场中打出干脆利落的聚怪与受击反馈。',
    src: BASE + 'art/aigc/gallery-vfx-rift.jpg',
  },
  {
    id: 'vfx-paper',
    cat: 'vfx',
    catLabel: '法术特效 · 无 HUD 实机',
    title: '法术 · 剪纸成兵（纸兵列阵齐射）',
    caption: '以非遗剪纸人偶为造型的召唤系法术，暖红灯笼微光与纸兵方阵自然融入园门守灯战场的视觉叙事。',
    src: BASE + 'art/aigc/gallery-vfx-paper.jpg',
  },
  {
    id: 'combat-musket',
    cat: 'vfx',
    catLabel: '第一人称实战 · 含战斗 HUD',
    title: '火绳枪广场守夜迎敌实机',
    caption: '第一人称体素火绳枪射击实机，同屏呈现长明灯耐久、第 3 夜波次进度、纸质小地图与快捷道具栏 UI。',
    src: BASE + 'art/aigc/gallery-combat-musket.jpg',
  },
  {
    id: 'art-weapons',
    cat: 'poster',
    catLabel: '美术视觉 · 兵器谱总览',
    title: '《游园拾影》兵器谱视觉海报（6 款武器）',
    caption: '桃木剑、火绳枪、弹弓、镐子、烟花筒、鞭炮串 6 款核心武器的统一视觉包装，展现 3D 体素资产与 2D 平面构成结合的审美把控。',
    src: BASE + 'art/aigc/gallery-art-weapons.jpg',
  },
  {
    id: 'art-featured',
    cat: 'poster',
    catLabel: '美术视觉 · 法术与武器精选',
    title: '武器与法术录精选视觉卡片',
    caption: '整合陨火术、裂隙坍缩、纸鸢乘风与核心武器的宣传级视觉卡组，统一书法字体层级、动势光环与场景背景氛围。',
    src: BASE + 'art/aigc/gallery-art-featured.jpg',
  },
  {
    id: 'art-props',
    cat: 'poster',
    catLabel: '美术视觉 · 防御装置与道具',
    title: '防御装置与道具美术视觉总览',
    caption: '涵盖连弩、木剑、烟花、烟花串、烟花筒与落雷塔 6 组装置道具视觉定调，服务于局内图标辨识与对外演示包装。',
    src: BASE + 'art/aigc/gallery-art-props.jpg',
  },
]

export const leyuanHardStats = [
  { value: '390', label: 'GDScript 逻辑脚本', sub: '七大联动系统与昼夜循环' },
  { value: '80', label: '自动化工具链脚本', sub: 'Python / Node.js / GDScript' },
  { value: '711', label: '自动化探针与回归测试', sub: '碰撞体 · 接缝 · 寻路 · 灯光' },
  { value: '65', label: '引擎落地 3D 模型', sub: 'GLB 优化减面与材质规范' },
]

export const stylizedRenderMetrics = [
  { value: '+1', label: '全场景仅增 Draw Call', sub: '单全屏后处理四边面 · 0 反面挤出面' },
  { value: '841', label: '运行时无损适配网格', sub: '不改源 .glb · 总开关一键回退' },
  { value: '9 个', label: 'O(1) Global Uniform', sub: '零每帧材质遍历 · 实时昼夜插值' },
  { value: '双端', label: 'Forward+ & WebGL2 同源', sub: 'Reverse-Z / Standard-Z 跨后端深度重构' },
]

export const stylizedRenderPairs = [
  {
    id: 'night-boat',
    tab: '01 · 夜景画舫与暖光贴图',
    badge: 'Layer 1+2 · 烘焙暖光贴图 × 1px 墨线',
    initialPos: 48,
    beforeLabel: '渲染前 · 标准 3D PBR（Stylized OFF）',
    afterLabel: '渲染后 · 风格化 2D + 烘焙暖光（Stylized ON）',
    beforeSrc: BASE + 'art/aigc/render-night-boat-before.jpg',
    afterSrc: BASE + 'art/aigc/render-night-boat-after.jpg',
    title: '夜景画舫与河道：暗沉 PBR 死黑木构 → 琥珀暖光溢散 + 冷月靛蓝层次 + 1px 墨线',
    insight:
      '未开启风格化前，标准 PBR 下多楼层画舫在夜晚大面积陷入死黑，串灯与地面之间缺乏暖色环境漫反射；开启双层风格化 2D 管线后，通过 2D 烘焙建筑暖光贴图（mainpark_warm_lightmap）在后处理中按世界高度衰减叠加琥珀暖光，零额外实时点光源开销，同时用深海墨蓝 1px 轮廓勾勒桥拱与栏杆，天灯与高光核心通过 highlight_guard 完整保护不发白。',
    telemetry: {
      drawCalls: '597 → 598 (+1 DC)',
      adapted: '841 网格运行时无损适配',
      shaders: 'stylized_toon_common.gdshaderinc + stylized_2d_post.gdshader',
    },
    passes: ['烘焙暖光贴图（0 额外实时光源）', '双阶冷月赛璐璐', '1px 深度外轮廓', '天空深度早退剔除'],
  },
  {
    id: 'day-gate',
    tab: '02 · 白昼园门牌楼木构',
    badge: 'Layer 1+2 · 三阶赛璐璐 × 体素六面保真',
    initialPos: 50,
    beforeLabel: '渲染前 · 标准 3D PBR（Stylized OFF）',
    afterLabel: '渲染后 · 风格化 2D 赛璐璐（Stylized ON）',
    beforeSrc: BASE + 'art/aigc/render-day-gate-before.jpg',
    afterSrc: BASE + 'art/aigc/render-day-gate-after.jpg',
    title: '白昼园门牌楼：灰闷 PBR 檐底阴影 → 清透暖琥珀赛璐璐 + 0.03m 斗拱体素棱角保真',
    insight:
      '标准 PBR 下背光牌楼与密集斗拱显得灰暗发闷；Layer 1 统一光照内核启用三阶硬边赛璐璐（day_toon_steps = 3.0）+ 世界法线六面体素锁（Voxel Facet Lock：顶面微亮、檐底压冷、X/Z 侧立面微差）+ 暗部清透靛紫染色，配合 Layer 2 抗掠射角 1px 暖墨线，让每根立柱、灯笼与牌匾都呈现动画电影般的明快通透质感。',
    telemetry: {
      drawCalls: '672 → 673 (+1 DC)',
      adapted: '829 网格运行时无损适配',
      shaders: 'stylized_toon.gdshader + stylized_2d_post.gdshader',
    },
    passes: ['三阶二次元赛璐璐', '体素六面朝向保真', '抗掠射角 1px 暖墨线', '近景 90° 折角内线'],
  },
  {
    id: 'day-boat',
    tab: '03 · 河道商街与远景宝塔',
    badge: 'Layer 2 · 远距双边色块 × 空气透视',
    initialPos: 50,
    beforeLabel: '渲染前 · 标准 3D PBR（Stylized OFF）',
    afterLabel: '渲染后 · 风格化 2D 远距分层（Stylized ON）',
    beforeSrc: BASE + 'art/aigc/render-day-boat-before.jpg',
    afterSrc: BASE + 'art/aigc/render-day-boat-after.jpg',
    title: '河道商街与远景宝塔：远景碎噪黑屋顶 → 双边色块简化 + 屋檐天光提亮 + 三层景深分离',
    insight:
      '135m 外的大雄宝殿与 212m 外的五层宝塔在常规渲染中容易糊成死黑块面；后处理管线在 58m–210m 区间自动介入深度/色彩双边平滑色块、屋檐向上法线天光反射提亮（distant_roof_sky_lift）与暗部加权天空青紫空气透视，近景游人/画舫清晰锐利，远景殿宇自动拉开动画背景级景深层次。',
    telemetry: {
      drawCalls: '609 → 610 (+1 DC)',
      adapted: '829 网格运行时无损适配',
      shaders: 'stylized_2d_post.gdshader（58m–210m 远距通道）',
    },
    passes: ['深度/色彩双边简化', '屋檐天光提亮', '暗部加权空气透视', '远景墨线平滑淡出'],
  },
  {
    id: 'day-overview',
    tab: '04 · 浮空宋风乐园全景',
    badge: 'Layer 2 · 天空深度早退 × 全园统调',
    initialPos: 50,
    beforeLabel: '渲染前 · 标准 3D PBR（Stylized OFF）',
    afterLabel: '渲染后 · 风格化 2D 全园统一（Stylized ON）',
    beforeSrc: BASE + 'art/aigc/render-day-overview-before.jpg',
    afterSrc: BASE + 'art/aigc/render-day-overview-after.jpg',
    title: '宋风浮空乐园高空俯瞰：死黑屋瓦与灰白广场 → 青黛天光屋檐 + 粉白云海零杂边剔除',
    insight:
      '全景高空视角下，原版深灰屋顶与粉白云海脱节明显；开启风格化后，深色屋面依据法线朝向承接青黛天光、广场地砖呈现暖象牙日照层次；同时片元着色器对天空深度执行 GPU Early-Out（is_sky_depth），跳过 4 邻域采样与描边计算，既省下大面积屏幕算力，又保证粉白云海 100% 干净零杂边。',
    telemetry: {
      drawCalls: '663 → 664 (+1 DC)',
      adapted: '829 网格运行时无损适配',
      shaders: 'stylized_2d_post.gdshader + park_island_palette.gdshader',
    },
    passes: ['天空深度 GPU 早退剔除', '青黛屋檐天光反射', '16-bit RG8 烘焙正交阴影', '全园色彩清透度收尾'],
  },
  {
    id: 'night-gate',
    tab: '05 · 夜间牌楼暖灯溢散',
    badge: 'Layer 2 · 软膝高光保护 × 暖冷中和',
    initialPos: 50,
    beforeLabel: '渲染前 · 标准夜间 PBR（Stylized OFF）',
    afterLabel: '渲染后 · 风格化 2D 暖灯氛围（Stylized ON）',
    beforeSrc: BASE + 'art/aigc/render-night-gate-before.jpg',
    afterSrc: BASE + 'art/aigc/render-night-gate-after.jpg',
    title: '夜间园门牌楼：冷暗死板门廊 → 暖金灯火中和冷影 + 斗拱细墨线清晰可读',
    insight:
      '在夜间极低照度下，单靠动态点光源不仅拖垮 WebGL2 帧率，还容易在 8-bit sRGB 帧缓冲里造成高光过曝断层；后处理暖光通道结合暖冷中和（cool_neutralize）与软膝高光压缩（Soft-Knee Roll-Off），让牌楼斗拱、红灯笼与石阶在暖金光池中层次饱满且完全兼顾浏览器端 8-bit 渲染输出。',
    telemetry: {
      drawCalls: '646 → 647 (+1 DC)',
      adapted: '841 网格运行时无损适配',
      shaders: 'stylized_2d_post.gdshader（Baked Warm Lightmap + Soft-Knee）',
    },
    passes: ['暖光池冷影中和', '软膝高光防过曝', '8-bit WebGL2 亮度校准', '斗拱细节 1px 墨线'],
  },
  {
    id: 'weapon-comic',
    tab: '06 · 武器漫画网点与色差描边',
    badge: 'Weapon Pass · 45° 半调网点 × 青品色差描边',
    initialPos: 68,
    beforeLabel: '渲染前 · 基础体素武器模型（无漫画层）',
    afterLabel: '渲染后 · 漫画半调网点 + 青品色差轮廓',
    beforeSrc: BASE + 'art/aigc/render-weapon-comic-before.jpg',
    afterSrc: BASE + 'art/aigc/render-weapon-comic-after.jpg',
    title: '第一人称火绳枪专属漫画通道：45° 屏幕空间半调网点 + 蜘蛛宇宙风青/品双色偏移描边',
    insight:
      '为拉开第一人称手持武器与背景建筑的视觉层级，在武器专属材质（stylized_weapon_comic.gdshader）与手持掩码后处理（held_comic.gdshaderinc）中实现 1080p 参考像素自适应的 45° 半调印刷网点、硬边高光切块以及低开销双偏移青/品红霓虹描边，既突出动作打击感，又保持 WebGL2 零循环常数 ALU 开销。',
    telemetry: {
      drawCalls: '独立 Mask SubViewport 合成',
      adapted: '6 款第一人称武器专属配色预设',
      shaders: 'stylized_weapon_comic.gdshader + held_comic.gdshaderinc',
    },
    passes: ['45° 屏幕空间半调网点', '硬边漫画高光切块', '青/品双色偏移外描边', 'CanvasLayer 像素 HUD 隔离'],
  },
]

export const stylizedRenderLayers = [
  {
    step: 'LAYER 01',
    title: '材质级体素赛璐璐内核',
    file: 'stylized_toon_common.gdshaderinc · stylized_2d_material_adapter.gd',
    desc: '运行时非侵入适配 800+ 不透明 StandardMaterial3D（按变体缓存 Shader、零修改源 GLB），统一注入 2–3 阶赛璐璐明暗、世界法线体素六面锁与分组边缘光（建筑 0.05 / 角色 0.55 / 武器 0.45），9 个 Global Uniform 实现 O(1) 实时昼夜插值。',
  },
  {
    step: 'LAYER 02',
    title: '单四边面跨后端后处理（+1 DC）',
    file: 'stylized_2d_post.gdshader（539 行）',
    desc: '兼容 Forward+（Reverse-Z）与 WebGL2（Standard-Z）线性深度重建；单次全屏通道同时完成 16-bit RG8 烘焙阴影、烘焙建筑暖光贴图、58m–210m 远距双边色块/屋檐天光/空气透视，以及抗掠射角 1px 墨线与天空深度早退剔除。',
  },
  {
    step: 'LAYER 03',
    title: '武器漫画通道与像素 UI 隔离',
    file: 'stylized_weapon_comic.gdshader · held_comic.gdshaderinc',
    desc: '第一人称手持武器叠加 45° 屏幕空间半调网点与青/品双色偏移描边强化操作焦点；所有 CanvasLayer（layer ≥ 10）在后处理之后渲染，确保宣纸手绘 HUD、小地图与像素字体 100% 原始锐利度零污染。',
  },
]

export const beforeAfterPairs = [
  {
    id: 'daynight',
    tab: '01 · 同机位昼夜全园光影',
    badge: '实时灯光 × 天空盒 × 自发光',
    title: '同机位实时昼夜切换：晴空漫反射光照 → 夜间灯火、天灯粒子与自发光氛围',
    beforeLabel: '白昼实机（晴空天空盒 + 日光主影）',
    afterLabel: '夜晚实机（靛蓝夜空 + 船灯 / 天灯自发光）',
    beforeSrc: BASE + 'art/aigc/compare-daynight-before.jpg',
    afterSrc: BASE + 'art/aigc/compare-daynight-after.jpg',
    insight:
      '同一全园机位下直观展示 Godot 4.7 180s 昼夜循环的实时光照切换：白天保持明快通透的青绿河道与云海天光；入夜后平滑过渡至深靛夜空、暖金画舫自发光、河岸串灯与漂浮天灯粒子，同时确保前景火绳枪与建筑轮廓清晰可读。',
    sourceNote: '留档依据：2026.12.14 主园同机位昼夜实机渲染留档（weapon-shading-20261214）',
  },
  {
    id: 'shader',
    tab: '02 · 武器实时着色器描边',
    badge: 'GLSL Shader × 视觉可读性',
    initialPos: 70,
    title: '同机位夜战着色器 A/B：赛璐璐暗墨线 → 青紫流光特效描边',
    beforeLabel: 'Cel 方案（常规暗墨线描边）',
    afterLabel: 'FX 方案（青紫霓虹能量描边 Shader）',
    beforeSrc: BASE + 'art/aigc/compare-shader-before.jpg',
    afterSrc: BASE + 'art/aigc/compare-shader-after.jpg',
    insight:
      '针对夜间低照度战场第一人称武器容易融入暗背景的问题，通过自定义武器着色器对比暗墨线描边（cel）与青紫高对比流光描边（fx）两套方案，结合独立掩码通道校验边缘锐度与 WebGL2 实时表现。',
    sourceNote: '留档依据：2026.12.14 夜战火绳枪 Cel vs FX 实时着色器同机位抓帧',
  },
  {
    id: 'lod',
    tab: '03 · 大殿金佛远距 LOD 修复',
    badge: '高/低模 LOD × 远景剪影保留',
    title: '主殿最远 LOD 层级优化：消除远距模型消失，稳态保留金佛视觉中心',
    beforeLabel: '优化前（最远 LOD 佛像消失成黑洞）',
    afterLabel: '优化后（低面数 LOD 完整保留金佛剪影）',
    beforeSrc: BASE + 'art/aigc/compare-lod-before.jpg',
    afterSrc: BASE + 'art/aigc/compare-lod-after.jpg',
    insight:
      '在广场远景视角下，原自动简化的最远 LOD 会导致主殿正门内的佛像网格坍缩消失，留下突兀的纯黑门洞；重新定制最粗层级 LOD 参数与网格保留策略后，在不增加远景渲染开销的前提下完整守住了中轴视觉焦点。',
    sourceNote: '留档依据：buddha-lod 多距离层级自动对比（before_coarsest vs after_coarsest）',
  },
  {
    id: 'boat',
    tab: '04 · 游船材质与场景配色',
    badge: '色彩审美 × 材质协调',
    title: '同机位游船试色迭代：压低高饱和暖橙，融入青黛古建色调体系',
    beforeLabel: '旧版试色（高饱和橙红船体）',
    afterLabel: '优化后（青黛黛瓦 + 暖木统一配色）',
    beforeSrc: BASE + 'art/aigc/compare-boat-before.jpg',
    afterSrc: BASE + 'art/aigc/compare-boat-after.jpg',
    insight:
      '初版游船大面积高饱和橙色与青绿色河道、岸边深木色牌楼产生刺眼冲突；调整为克制的深棕木构、青灰黛瓦与局部暖金窗棂后，画舫既保留码头视觉中心，又自然融入主园整体东方色彩体系。',
    sourceNote: '留档依据：2026.12.05 同机位游船材质试色前后对比（boat-palette）',
  },
  {
    id: 'ui',
    tab: '05 · 宣纸 UI 与氛围体系重构',
    badge: '界面艺术风格统一 × 实机光影',
    initialPos: 26,
    title: '12.01 暗色工程面板 → 12.18 宣纸剪纸 UI 体系与柔光实机氛围',
    beforeLabel: '12.01 留档（通用深黑方框菜单）',
    afterLabel: '12.18 实机（暖米宣纸手绘卡片 + 黛绿滑杆）',
    beforeSrc: BASE + 'art/aigc/compare-ui-before.jpg',
    afterSrc: BASE + 'art/aigc/compare-ui-after.jpg',
    insight:
      '摒弃通用黑底金框的“工程感”界面，统一重构为贴合皮影与手艺题材的暖米宣纸不规则卡片、黛绿进度滑杆与圆润交互按钮，同时补齐音乐/音效/视角灵敏度调节项并协同升级背景光影层次。',
    sourceNote: '留档依据：12.01 Web 质量检查留档 vs 12.18 游园设置实机界面',
  },
  {
    id: 'crowd',
    tab: '06 · 48 人群像程序化配色',
    badge: '程序化人群 × 视觉去重',
    title: '日间 48 位游客群像迭代：从 8 列同色克隆人到程序化多色板服饰分布',
    beforeLabel: '优化前（同模型同色块机械重复）',
    afterLabel: '优化后（48 位游客程序化多色板去重）',
    beforeSrc: BASE + 'art/aigc/compare-crowd-before.jpg',
    afterSrc: BASE + 'art/aigc/compare-crowd-after.jpg',
    insight:
      '在不额外增加 3D 角色建模工作量的前提下，通过程序化服饰色板映射打破 8 类基础游客模型的“克隆感”，将 48 名游园 NPC 排阵对比验收，确保人群漫游时色彩丰富且整体明度受控。',
    sourceNote: '留档依据：2026.12.11 48 位游客八列同屏对比测试（visitor-variety）',
  },
]

export const pipelineStages = [
  {
    num: '01',
    stage: '概念原画与审美定调',
    subtitle: '先立风格锚点，杜绝廉价 AI 塑料感',
    desc: '依托 211 环境设计空间审美底盘，根据项目题材定制差异化 2D 视觉语言（水墨岩彩、硬边赛璐璐、高精像素、手绘水彩），配合 Gemini Gem 规范提示词与色板边界，保证概念图到实机的视觉统一性。',
    proof: ['2D 风格化概念原画 5 套', 'Gemini Gem 像素风格规范', '游船 / 游客 48 色同机位试色'],
  },
  {
    num: '02',
    stage: '高/低模减面、UV 材质与骨骼规范',
    subtitle: '懂资产进引擎的标准，用脚本自动化清理',
    desc: '熟悉从原稿高模到游戏低模的网格简化、UV 纹理压缩与骨骼权重限制。在《代号：乐园》中编写 Node.js 优化脚本，调用 @gltf-transform、meshoptimizer 与 sharp 将原稿 GLB 自动减面至 40,000 目标面数、压缩贴图，并把 12 槽蒙皮权重重归一裁剪至 Godot 支持的 8 骨骼上限。',
    proof: ['tools/optimize_player_model.mjs', 'tools/prepare_interaction_character_model.mjs', '65 个引擎实机 GLB 资产'],
  },
  {
    num: '03',
    stage: '程序化贴图、天空盒与 3D 离屏图标管线',
    subtitle: '把重复性美术资产生产变成可复现代码',
    desc: '围绕林场、采石场与道具系统搭建多组 Python + Godot 无头批处理工具：自动生成木构/矿石体素材质与 Web 轻量化天空盒，并用离屏场景直接把 3D 道具模型按统一机位批量渲染为背包图标，消除人工截图标注的风格偏差。',
    proof: ['generate_timber_textures.py', 'generate_quarry_textures.py', 'prepare_web_skyboxes.py', 'render_item_icon_models.gd'],
  },
  {
    num: '04',
    stage: '双层风格化 2D 渲染、Shader 预热与 Web 性能表现',
    subtitle: '仅 +1 Draw Call 落地二次元赛璐璐 × 墨线 × 烘焙暖光',
    desc: '主导设计并落地《代号：乐园》双层风格化 2D 渲染管线（stylized_2d_renderer.gd / stylized_2d_post.gdshader / stylized_toon_common.gdshaderinc），实现体素保真三阶赛璐璐、跨后端（Forward+ / WebGL2）1px 深度墨线、烘焙暖光贴图与第一人称武器漫画半调网点；同时编写 WebGL2 着色器抓取与预热缓存脚本消除浏览器冷启动卡顿。',
    proof: ['stylized_2d_post.gdshader (539行)', 'stylized_toon_common.gdshaderinc', 'stylized_weapon_comic.gdshader', 'tools/update_park_shaders.js'],
  },
  {
    num: '05',
    stage: '场景地编、承重碰撞体与自动化探针验收',
    subtitle: '所见即所玩：空间动线与物理碰撞零穿模',
    desc: '统筹主园、林场、采石场三张 3D 地图的地编动线与装饰层布局，实现四类建筑方块真实承重传导、连锁坍塌与回收；编写桥面接缝、阶梯静力支撑、建造地基与敌人场景障碍寻路等自动化探针，每次改完地编或代码自动跑回归。',
    proof: ['_verify_bridge_seams_readonly.gd', 'stairs_static_support_probe.gd', 'build-foundation-probe.gd', '711 份自动化测试脚本'],
  },
]

export const aiCodeTabs = [
  {
    id: 'stylized-post',
    label: '双层风格化 2D 渲染与墨线 GLSL',
    file: 'Daihao：Leyuan/script/rendering/stylized_2d_post.gdshader',
    tag: 'Godot 4.7 GLSL · Forward+ & WebGL2 · +1 DC',
    summary:
      '真实项目核心后处理着色器（539 行）：双后端线性深度重构、天空深度 GPU 早退剔除、抗掠射角 1px 外轮廓 + 近距 90° 体素折角细线，并在同一通道内叠加 16-bit 烘焙阴影、建筑暖光贴图与 58m–210m 远距空气透视。',
    code: `// Daihao：Leyuan/script/rendering/stylized_2d_post.gdshader（真实工程摘录）
// 1. 天空深度早退（Forward+ Reverse-Z / WebGL2 Standard-Z 双端同源）
bool is_sky_depth(float raw_depth) {
#if CURRENT_RENDERER == RENDERER_COMPATIBILITY
    return raw_depth >= 0.9999;
#else
    return raw_depth <= 0.0001;
#endif
}

// 2. 抗掠射角宏观外轮廓（避免平视广场地砖产生误线）
float sil_x = max((d_l - d_c) + (d_r - d_c), 0.0) / max(d_c, 0.5);
float sil_y = max((d_u - d_c) + (d_d - d_c), 0.0) / max(d_c, 0.5);
float adaptive_thresh = mix(outline_depth_threshold,
    max(outline_depth_threshold * 0.56, 0.012), smoothstep(45.0, 175.0, d_c));
float sil_edge = smoothstep(adaptive_thresh, adaptive_thresh * 2.0, max(sil_x, sil_y)) * sil_fade;`,
  },
  {
    id: 'mesh-opt',
    label: 'GLB 自动减面与 8 骨骼裁剪',
    file: 'Daihao：Leyuan/tools/optimize_player_model.mjs',
    tag: 'Node.js · gltf-transform · meshoptimizer',
    summary:
      '真实工程脚手架：以原始未改 GLB 为唯一真源，自动执行焊接、Meshopt 减面（目标 40,000 三角面）、sharp 贴图压缩，并将原始 12 槽骨骼权重按强度排序重归一到 Godot 8 骨骼上限，同时记录 SHA-256 校验。',
    code: `// Daihao：Leyuan/tools/optimize_player_model.mjs（真实工程摘录）
const { NodeIO } = require('@gltf-transform/core');
const { weld, compactPrimitive, dedup, prune, resample, textureCompress }
  = require('@gltf-transform/functions');
const { MeshoptSimplifier } = require('meshoptimizer');

const sourcePath = resolve(projectRoot, 'ART/Animation/base_basic_pbr.glb');
const targetPath = resolve(projectRoot, 'ART/Animation/Optimized/base_basic_pbr.glb');
const targetTriangles = 40_000;

// Godot 最多支持 8 根骨骼权重影响：
// 从原始 12 槽中按权重降序保留最强 8 根并重新归一化，避免蒙皮拉扯。
const sourceTriangles = primitive.getIndices().getCount() / 3;
const sourceJointNames = root.listSkins()[0].listJoints().map(j => j.getName());`,
  },
  {
    id: 'shader-cache',
    label: 'WebGL2 Shader 预热缓存裁剪',
    file: 'Daihao：Leyuan/tools/update_park_shaders.js',
    tag: 'Node.js · WebGL2 GLSL 300 es · node --test',
    summary:
      '真实 Web 端优化脚本：解析菜单与夜战实机抓取的 WebGL2 着色器对，校验顶点/片元完整性，过滤已废弃的聚光灯变体宏组合并生成 gzip 预热缓存包，由单元测试守护二次抓取零新增。',
    code: `// Daihao：Leyuan/tools/update_park_shaders.js（真实工程摘录）
const isVertex = source => /\\bgl_Position\\b/.test(source);

function hasObsoleteSpotlights(pair, where) {
  pair.forEach((source, i) => {
    const valid = /^#version 300 es\\r?\\n/.test(source)
      && /\\bvoid\\s+main\\s*\\(/.test(source)
      && isVertex(source) === (i === 0);
    assert(valid, where + ' invalid ' + (i ? 'fragment' : 'vertex') + ' source');
  });
  // 与 test_web_night_shader_warmup.js 规则同步，剔除废弃聚光灯宏组合
  return pair.some(src => /^#define DISABLE_LIGHTMAP$/m.test(src)
    && !/^#define DISABLE_LIGHTING$/m.test(src)
    && !/^#define DISABLE_LIGHT_SPOT$/m.test(src));
}`,
  },
  {
    id: 'agent-loop',
    label: 'AI Agent 工程闭环：写完即探针验证',
    file: 'Daihao：Leyuan/tools/run_tests.ps1 + tests/',
    tag: 'Codex / Claude Code · Godot Headless · 711 Tests',
    summary:
      '驾驭 AI 写大型游戏代码不失控的关键不是“写更长 Prompt”，而是用机器可执行的验收护栏约束 AI：先立基线探针 → 拆分子模块交由 Agent 编码 → 跑无头引擎探针（接缝/碰撞/承重/寻路/剧情）+ 截图比对 → 全部变绿再合入。',
    code: `# AI 辅助开发真实回归闭环（《代号：乐园》工程实践）
1. 问题与约束定义   -> 明确边界条件（如：桥梁接缝误差、8骨骼限制、3夜6/15/20波次）
2. 探针先行（红）   -> 编写 Godot 无头探针（_verify_bridge_seams_readonly.gd 等）
3. Agent 协同编码   -> Codex / Claude Code 分模块实现 GDScript 与 Python/Node 工具
4. 自动回归（绿）   -> run_tests.ps1 批量运行 711 份测试 + 实机同机位截图对比
5. 双端导出验收     -> Windows Desktop + Web (WASM / WebGL2 Shader Warmup) 实机验证`,
  },
]

export const flagshipAiGames = [
  {
    id: 'leyuan',
    badge: '主推旗舰案例 · 审美 × 引擎 × AI 全链路',
    index: '01',
    title: '代号：乐园',
    subtitle: 'Godot 4.7 · 3D 昼夜承重建造 × 动作守灯 × 非遗皮影叙事（PC + Web 双端）',
    cover: BASE + 'art/leyuan-shadowplay.jpg',
    secondary: [
      BASE + 'art/leyuan-hall.jpg',
      BASE + 'art/aigc/gallery-pagoda-wheel.jpg',
      BASE + 'art/aigc/gallery-vfx-shadow.jpg',
      BASE + 'art/aigc/gallery-vfx-meteor.jpg',
    ],
    highlights: [
      'AI Agent 协同落地 390 份 GDScript、80 个资产/渲染工具脚本与 711 份自动化探针测试',
      '覆盖完整美术进引擎链路：65 个 GLB 模型优化减面、程序化贴图天空盒、WebGL2 Shader 预热',
      '以环境设计审美持续打磨皮影戏楼、重檐主殿、游船配色、采石场地编与纸质 UI',
      '实机跑通昼夜 180s 循环、四类方块承重坍塌、五类防御工事与真实操作驱动教学',
    ],
    tags: ['Godot 4.7', 'Codex / Claude Code', 'GLB 减面管线', 'WebGL2 Shader', '地编与碰撞体'],
    link: { label: '在系统策划主站查看完整系统蓝图', href: './index.html#project-daihao-leyuan' },
  },
  {
    id: 'campus',
    badge: '单人 AI 从头搓游戏案例',
    index: '02',
    title: 'My Campus L.I.F.E.',
    subtitle: 'AI Agent 编程 × Gemini Gem 模块化像素资产 × Godot 2D 校园叙事原型',
    cover: BASE + 'art/campus-world-2d.jpg',
    secondary: [],
    highlights: [
      '完整验证“单人驾驭 AI 从 0 到 1 搓出一款可玩游戏”的高速原型生产链路',
      '用 Gemini Gem 固化 2D 像素美术规范与色板，批量生成风格一致的校园建筑与道具素材',
      '以 Codex / Claude Code 协同编写 Godot 场景切换、日程推进与多分支对话事件系统',
      '跑通从策划构思、资产产出、程序开发到可演示实机的单人全栈闭环并公开发布演示视频',
    ],
    tags: ['AI 从头搓游戏', 'Gemini Gem 资产规范', 'Codex / Claude Code', 'Godot 2D 像素'],
    link: { label: '观看 Bilibili 实机演示 ↗', href: 'https://www.bilibili.com/video/BV1UhbV68EYF/?', external: true },
  },
]

export const supportingProofs = [
  {
    tag: 'AI 美术协同 · 实测验证',
    title: '五行墨灵（腾讯游戏创作大赛 RPG）',
    stat: '300+ 玩家 · 92% 好评',
    desc: '引入 AI 工具分担中小团队美术制作压力，同时独立完成快捷轮盘、角色对话与宠物状态栏系统设计及跨职能落地。',
    href: 'https://www.bilibili.com/video/BV1RPeP6REna/',
    external: true,
    cta: '观看演示 ↗',
  },
  {
    tag: '程序 + 策划双栈交付',
    title: '梦的末班车（TapTap 聚光灯极限开发）',
    stat: '限时交付 · 上架试玩',
    desc: '兼任程序与系统策划，在限时赛程内编码落地三色记忆云团“涌现”调度机制并完整上架 TapTap 试玩。',
    href: 'https://www.taptap.cn/app/956025?utm_medium=share&utm_source=qrcode&share_id=1FF3EDD8BADC',
    external: true,
    cta: '前往 TapTap ↗',
  },
  {
    tag: '游戏深度理解底盘',
    title: '6,660 小时跨平台玩家档案 & 系统拆解',
    stat: '36 款游戏 · 2 份商业拆解',
    desc: '长期一线游玩积累的玩法直觉，加上《燕云十六声》商城与《荒野乱斗》养成两份完整系统策划案，确保 AI 产出真正服务于好玩。',
    href: './game-experience.html',
    external: false,
    cta: '查看玩家档案 ↗',
  },
]
