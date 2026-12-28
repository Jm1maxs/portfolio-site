import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, Compass, Cpu } from 'lucide-react'
import { Chapter, Options } from './UI'
import { section } from '../aigcData'

const cases = [
  {
    tab: '风格化 Shader',
    target: 'stylized-render',
    targetLabel: '查看 02 · 风格化渲染',
    mine: '我先在实机中圈出四个画面问题：斗拱背光面偏灰、暮色暖光容易泛白、天空边缘出现描边杂线、远景层次拉不开；定好效果方向后，用 5 组同机位实机截图逐一核对。',
    ai: '按我的拆分写出 539 行跨 Forward+ / WebGL 2 着色器与开关抓帧脚本，完成法线分阶、烘焙暖光合成、深度描边与半调网点（全场景仅新增 +1 Draw Call）。',
    files: 'stylized_2d_post.gdshader · stylized_toon_common.gdshaderinc',
  },
  {
    tab: '性能与 Web 移植',
    target: 'performance',
    targetLabel: '查看 03 · 性能与 Web 移植案例',
    mine: '我定位到 Web 端首次采矿 7 秒冻结、主场景 8,592 个材质面过载、恢复 100% 清晰度后的入场阻塞和 8 敌近战长帧，定下不降画质的底线并复测每项前后数据。',
    ai: '按需求写出 2,561 帧 WebGL 2 采帧脚本、粒子材质预热、离线顶点色合批、16m 空间分块、4.5 ms 分帧适配与光场原生查找，首绘降 97.7%，主场景绘制降 86.9%。',
    files: 'mainpark_performance.md · web_first_mining_2026_12_01.md',
  },
  {
    tab: '程序化水面',
    target: 'shader',
    targetLabel: '查看 04 · 程序化像素水面',
    mine: '针对 21 块缺少连续 UV 的河道网格，我提出水纹必须跨缝连续、支持在 Inspector 直接调参且不增加 Draw Call，并在桥洞与河口实机检查衔接效果。',
    ai: '基于世界空间 XZ 坐标量化写出像素河面着色器与 Uniform 材质控制器，同时移植到网页实时交互演示，开关效果前后绘制次数保持一致。',
    files: 'voxel_rebirth_material.gd · river.frag',
  },
  {
    tab: '3D 资产减面',
    target: 'pipeline',
    targetLabel: '查看 05 · 角色网格与骨架优化',
    mine: '我定下 4 万面预算、52 根单骨架和 WebP 贴图规格，重点检查减面后的正面剪影、4 组动画姿态衔接以及穿插细节。',
    ai: '基于 meshoptimizer 编写 Node.js 批处理脚本，自动完成减面（−92%）、合骨架、贴图压缩与五点四元数误差校验（最大关节分量差 0.00000276）。',
    files: 'prepare_interaction_character_model.mjs · interaction_character_report.json',
  },
  {
    tab: '图标与 UI',
    target: 'ui-compare',
    targetLabel: '查看 08 · UI 风格迭代对照',
    mine: '我重点把控 32px 背包尺寸下的道具剪影辨识度、整套配色统一，并将旧版暗黑硬边界面整体重构为动森风暖纸卡片与手剪有机边缘。',
    ai: '编写 Godot 离屏正交渲染、OpenCV 轮廓融合、K-means 色板重映射脚本，以及暖纸圆角、平滑边缘与多分辨率适配的 Godot Control 界面脚本。',
    files: 'render_item_icon_models.gd · scripts/icon-workflow.py',
  },
]

export default function AiTaWorkflow() {
  const [pick, setPick] = useState(0)
  const item = cases[pick]
  return (
    <section className="ai-wrap ai-section" id="ai-ta">
      <Chapter num="01" tag="AI 协同制作 · Codex / Claude Code / Python" title="我主导的 AI 协作" />
      <p className="ta-intro">在这个项目里，我负责提出画面问题、定好规格与预算，再指挥 Codex、Claude Code 和 Python 脚本完成具体实现，最后回到实机逐项验收。</p>

      <div className="ta-matrix">
        <div className="ai-row ta-matrix-head">
          <Options label="选择技术模块" options={cases.map(c => c.tab)} value={pick} onChange={setPick} />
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
                <div className="ta-role-tag"><Compass size={16} /><span>我定方向与验收</span></div>
                <p>{item.mine}</p>
              </div>
              <div className="ta-role-card is-ai">
                <div className="ta-role-tag"><Cpu size={16} /><span>AI 完成的实现</span></div>
                <p>{item.ai}</p>
              </div>
            </div>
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
