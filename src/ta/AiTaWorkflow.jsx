import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, CheckCircle2, Compass, Copy, Cpu, Plus, Terminal } from 'lucide-react'
import { Chapter, Options } from './UI'
import { section } from '../aigcData'

const cases = [
  {
    tab: '风格化 Shader',
    target: 'stylized-render',
    targetLabel: '查看 02 · 风格化渲染',
    mine: '我先在主殿搭出三阶着色原型，固定机位观察斗拱和飞檐。切到暮色后，檐底的木构层次难以分辨，灯笼泛白，屋脊与天空交界处还出现了多余的描边。',
    ai: '借助 AI，我按世界空间法线调整各朝向的明度，限制暖光增益，并修正了两个渲染后端的天空深度判定。随后用 5 组同机位截图复核画面，实测开启效果只增加 1 次绘制调用。',
    files: 'stylized_2d_post.gdshader · stylized_toon_common.gdshaderinc',
    prompt: {
      tool: 'Codex / Claude Code · Godot 4.7 Shader',
      tags: ['上下文锚定', '法线与高光约束', '双后端分流', '+1 DC 上限'],
      note: '把“檐底太糊、灯笼过曝、云边黑线”转成可计算的法线区间、高光保护阈值与双后端天空深度判定，避免 AI 为了提亮盲目加灯。',
      text: `【任务范围】
仅修改 stylized_toon_common.gdshaderinc 与 stylized_2d_post.gdshader，服务《游园拾影》暮色重檐主殿、皮影戏楼与石拱桥场景。

【硬约束】
1. 材质阶段用 inv_view 将法线变换至世界空间：按 wn.y 区分顶面(+0.07)与檐底(-0.16)，用 abs(wn.x)-abs(wn.z) 拉开侧面对比，最终系数钳位在 [0.72, 1.13]。
2. 屏幕空间烘焙暖光叠加必须加入高光保护 smoothstep(0.72, 1.02)，高亮区域最少保留 16% 层次，避免灯笼过曝截断。
3. 深度描边前按 CURRENT_RENDERER 提前剔除天空像素（Compatibility >= 0.9999，Forward+ <= 0.0001）；Compatibility 路径跳过双边颜色权重平滑。

【禁止项】
- 不新增实时点光源，不拆解既有合批网格。
- 开启整套风格化后处理后，全场景新增 Draw Call 不得超过 +1。

【验收输出】
输出 5 组同机位开关对照图，并记录 Forward+ / Compatibility 双后端 Draw Call 与高光区域细节。`,
    },
  },
  {
    tab: '性能与 Web 移植',
    target: 'performance',
    targetLabel: '查看 03 · 性能与 Web 移植案例',
    mine: '我先把采矿和近战原型跑在浏览器里，以 100% 渲染分辨率测试冷启动和连续战斗。第一次挥镐时画面冻结超过 7 秒，8 敌近战时也会出现长帧。',
    ai: '我用 AI 辅助编写 WebGL 2 采帧脚本，把粒子材质预热移到加载阶段。隔离复测中，粒子首绘等待缩短了 97.7%。8 敌近战的 P95 帧间隔仍为 20.18 ms，后续优化重点是寻路和物理更新。',
    files: 'mainpark_performance.md · web_first_mining_2026_12_01.md',
    prompt: {
      tool: 'Codex / Claude Code · WebGL 2 诊断与预热',
      tags: ['隔离采帧', '变体裁剪', '禁止伪造数据', '保留未解瓶颈'],
      note: '明确禁止靠降分辨率、关特效或挑样本“刷出好看帧率”，要求把已解决项与剩余瓶颈按同一口径列明。',
      text: `【任务范围】
排查《游园拾影》WebGL 2 导出版本（100% 渲染分辨率）冷启动首次挥镐卡顿 >7s 与夜战 8 敌近战掉帧；涉及 tools/update_park_shaders.js 与加载期着色器预热逻辑。

【硬约束】
1. 先编写同设备隔离采帧脚本，分别记录“首次挥镐粒子材质编译耗时”与“8 敌近战 P95 帧间隔”，窗口失焦样本直接丢弃，不进入结论。
2. 将采矿与夜战粒子变体前移至加载阶段预热；校验 #version 300 es 顶点/片元配对，自动过滤废弃聚光灯宏组合（含 DISABLE_LIGHTMAP 且未定义 DISABLE_LIGHT_SPOT）。

【禁止项】
- 禁止通过降低默认渲染分辨率、关闭核心特效或改写旧测试用例来换取帧率数字。

【验收输出】
输出前后隔离复测数据表，分别注明已消除的阻塞（粒子首绘等待）与仍待优化的瓶颈（8 敌寻路与物理更新 P95）。`,
    },
  },
  {
    tab: '程序化水面',
    target: 'shader',
    targetLabel: '查看 04 · 程序化像素水面',
    mine: '我先在一段河道上验证像素水纹的流速和步进频率。铺到整条河后，21 块网格的 UV 不连续，水纹在桥洞和河口的拼接处明显错位。',
    ai: '我用 AI 辅助把采样坐标改为世界空间 XZ，并通过 uniform 同步各段材质参数。回到桥洞和河口检查时，水纹已能连续流过接缝，开关效果前后的绘制次数也保持一致。',
    files: 'voxel_rebirth_material.gd · river.frag',
    prompt: {
      tool: 'Codex / Claude Code · Godot Shader / GDScript',
      tags: ['无 UV 边界', '世界空间量化', '零深度采样', '可逆恢复'],
      note: '提前写清“21 块河面无 UV、84 个面复用同一资源、默认不读深度”，避免 AI 写出依赖 UV 滚动或屏幕深度的高开销常规水体。',
      text: `【任务范围】
在 WaterVoxelRebirth 控制器上，为 LEYUAN_fixed_backdrops.scn 中 21 块 tiled cyan water surface_*（共 84 个材质面，均无 UV、无顶点色、无贴图）接入低开销像素流动水纹与岸边水沫。

【硬约束】
1. 流动、闪烁与水沫统一基于世界空间 XZ（长轴 +Z），用 floor/step 硬量化 0.3m 像素格，保留既有河口消融遮罩与源颜色/粗糙度。
2. 默认路径严禁声明深度采样器、严禁新增贴图采样；84 个面复用同一 Shader 资源，Inspector 调参只更新 uniform，不重建网格。
3. 东岸岸内搭接 water_bank_overlap 须在河口动画区前 1m 渐退至 0；移除控制器时完整恢复原材质与剔除边距。

【禁止项】
- 不新增水面几何、粒子、法线贴图、反射/折射通道，不改动项目全局纹理过滤。

【验收输出】
补齐 tests/test_river_pixel_water.gd 回归测试，并输出 1000 × 720 同机位开关截图与 Draw Call 核对（Forward+ 110 / Compatibility 116）。`,
    },
  },
  {
    tab: '3D 资产与重拓扑',
    target: 'pipeline',
    targetLabel: '查看 05 · 角色网格与骨架优化',
    mine: '我先用原始角色跑通 4 组动作，确定 4 万面与 52 根骨骼的运行时预算；随后针对网页展示，拆解头部五官、汉服交领、空心袖口与发片结构，定下分部位纯四边面重拓扑方案。',
    ai: '运行时用 AI 编写 meshoptimizer 批处理脚本将单网格三角面减少 92% 并逐轨校验四元数误差；网页预览则在 Blender 5.0 中按 10 个独立部位重建 6,278 个纯四边面，保留眼口环线与关节三环结构并压缩至 0.80 MB。',
    files: 'prepare_interaction_character_model.mjs · keeper-preview.glb',
    prompt: {
      tool: 'Antigravity / Codex · Blender 5.0 Python + meshoptimizer',
      tags: ['分部位纯四边面', '眼口与关节环线', '四元数符号对齐', '0 非四边面'],
      note: '明确列出 10 个分部位壳体、眼周双环、关节三环与四元数符号对齐规则，堵死“自动重拓扑斜扭”和“等价四元数误报误差”两类问题。',
      text: `【任务范围】
两条角色资产管线：① 运行时 GLB 减面与四合一动作重映射（prepare_interaction_character_model.mjs）；② 网页 3D 展示模型在 Blender 5.0 中分部位四边面重拓扑。

【硬约束】
1. 运行时管线：控制在 40,000 三角面与单套 52 根骨骼内，在 0% / 25% / 50% / 75% / 100% 采样核对关节变换；比较旋转前先对齐四元数符号（dot < 0 取反），最大分量差须 < 0.00001。
2. 展示重拓扑：按头、颈、躯干交领、袖口、手、腰带、下裳、腿、靴、发片建 10 个独立对称纯四边面壳体（non_quads == 0）；眼周保留双同心环、嘴部保留环线，肩/肘/腕/髋/膝保留三环变形线。
3. 导出 UVMap（1024 WebP + Cycles AO 烘焙）与 UVMap.001（每四边面 [0,1]×[0,1] 线框 UV），权重限 4 骨并做 Meshopt 压缩。

【禁止项】
- 禁止一键自动重拓扑导致躯干斜扭、眼口缺环线或手部面密度突增；不得改动原动作时长与 Hips 根骨命名。

【验收输出】
输出正/侧/背/面部特写线框图与 4 段动作实机回放校验结果，并核对导出的 GLB 体积与 TEXCOORD_1 属性。`,
    },
  },
  {
    tab: '图标与 UI',
    target: 'ui-compare',
    targetLabel: '查看 08 · UI 风格迭代对照',
    mine: '我先搭出背包和界面原型，把道具图标缩到实际显示的 32 px 检查剪影辨识度，同时梳理主菜单、HUD、背包和许愿牌的青瓷手绘描边层级与多分辨率安全区。',
    ai: '我用 AI 辅助串联 Godot 正交渲染、OpenCV 轮廓提取与 K-means 色板映射，并用贝塞尔曲线实现青瓷变宽描边控件，再按 1280×720、1600×900、1920×1080 三档视口逐页核验。',
    files: 'render_item_icon_models.gd · ui_page_specification.md',
    prompt: {
      tool: 'Codex / Python + OpenCV + Godot UI',
      tags: ['32 px 剪影底线', '青瓷变宽描边', 'CanvasLayer 层级', '三档分辨率'],
      note: '把视觉风格（#8FB9A8 青瓷变宽描边、32 px 剪影可读性）和引擎基线（canvas_items + expand、既有层级号）写在同一份约束里，减少返工。',
      text: `【任务范围】
覆盖《游园拾影》6 件武器道具图标批处理管线与 5 套游戏 UI（对话气泡、局内 HUD、32 格物品栏、许愿牌、游园设置）的青瓷手绘风格重构。

【硬约束】
1. 图标管线：Godot 独立视口固定正交相机与光照渲染，OpenCV 融合亮度边缘与 Alpha 外轮廓，K-means 提取 8 色色板并量化至 32 × 32 网格，外缘补 1 px 深紫暗边以保留弹弓弓臂与火绳枪枪托剪影。
2. UI 控件：用贝塞尔曲线 PaperOrganicStyleBox 绘制 #8FB9A8 青瓷变宽描边，严守既有 CanvasLayer 层级（HUD 10 / 物品栏 20 / 任务板 32），适配 canvas_items + expand 伸缩模式。

【禁止项】
- 不可将 1920 × 1080 写死为唯一固定基准，不可退回等宽直线边框或改动 32 格背包原有交互逻辑。

【验收输出】
在 1280 × 720、1600 × 900、1920 × 1080 三档窗口下复测锚点、安全边距与鼠标事件过滤，并在 32 px 实际尺寸下验收图标剪影。`,
    },
  },
]

export default function AiTaWorkflow() {
  const [pick, setPick] = useState(0)
  const [copied, setCopied] = useState(false)
  const item = cases[pick]

  function handleSelect(next) {
    setPick(next)
    setCopied(false)
  }

  function handleCopy() {
    navigator.clipboard?.writeText(item.prompt.text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }).catch(() => {})
  }

  return (
    <section className="ai-wrap ai-section" id="ai-ta">
      <Chapter num="01" tag="AI 协同制作 · Codex / Claude Code / Python" title="我主导的 AI 协作" />
      <p className="ta-intro">我先独立搭出最小可运行原型，尽快在实机里验证核心玩法和画面效果。方向确定后，再用结构化提示词向 AI 明确范围、硬约束与验收口径，最后由我在相同条件下复测并决定取舍。</p>

      <div className="ta-matrix">
        <div className="ai-row ta-matrix-head">
          <Options label="选择技术模块" options={cases.map(c => c.tab)} value={pick} onChange={handleSelect} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={item.tab}
            className="ta-matrix-body"
            aria-live="polite"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="ta-roles-grid">
              <div className="ta-role-card is-mine">
                <div className="ta-role-tag"><Compass size={16} /><span>我先做原型验证</span></div>
                <p>{item.mine}</p>
              </div>
              <div className="ta-role-card is-ai">
                <div className="ta-role-tag"><Cpu size={16} /><span>AI 辅助优化与修复</span></div>
                <p>{item.ai}</p>
              </div>
            </div>

            <details className="ta-prompt-drawer">
              <summary>
                <span className="ta-prompt-summary-left">
                  <Terminal size={15} aria-hidden="true" />
                  <span>展开查看精修提示词 · {item.tab}</span>
                  <em>{item.prompt.tool}</em>
                </span>
                <Plus size={17} className="ta-prompt-plus" aria-hidden="true" />
              </summary>
              <div className="ta-prompt-panel">
                <div className="ta-prompt-bar">
                  <div className="ta-prompt-tags">
                    {item.prompt.tags.map(t => <span key={t}>{t}</span>)}
                  </div>
                  <button type="button" className="ta-prompt-copy" onClick={handleCopy}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? '已复制' : '复制提示词'}</span>
                  </button>
                </div>
                <p className="ta-prompt-note"><strong>精修思路：</strong>{item.prompt.note}</p>
                <pre className="ta-prompt-pre" tabIndex={0}>{item.prompt.text}</pre>
              </div>
            </details>

            <div className="ta-matrix-foot">
              <span><CheckCircle2 size={15} /> <code>{item.files}</code></span>
              <a href={section(item.target)} className="ta-link">{item.targetLabel} <ArrowUpRight size={16} /></a>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
