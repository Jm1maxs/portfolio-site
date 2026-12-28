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
    mine: '我先在主殿搭出三阶着色原型，固定机位观察斗拱和飞檐。切到暮色后，檐底的木构层次难以分辨，灯笼泛白，屋脊与天空交界处还出现了多余的描边。',
    ai: '借助 AI，我按世界空间法线调整各朝向的明度，限制暖光增益，并修正了两个渲染后端的天空深度判定。随后用 5 组同机位截图复核画面，实测开启效果只增加 1 次绘制调用。',
    files: 'stylized_2d_post.gdshader · stylized_toon_common.gdshaderinc',
  },
  {
    tab: '性能与 Web 移植',
    target: 'performance',
    targetLabel: '查看 03 · 性能与 Web 移植案例',
    mine: '我先把采矿和近战原型跑在浏览器里，以 100% 渲染分辨率测试冷启动和连续战斗。第一次挥镐时画面冻结超过 7 秒，8 敌近战时也会出现长帧。',
    ai: '我用 AI 辅助编写 WebGL 2 采帧脚本，把粒子材质预热移到加载阶段。隔离复测中，粒子首绘等待缩短了 97.7%。8 敌近战的 P95 帧间隔仍为 20.18 ms，后续优化重点是寻路和物理更新。',
    files: 'mainpark_performance.md · web_first_mining_2026_12_01.md',
  },
  {
    tab: '程序化水面',
    target: 'shader',
    targetLabel: '查看 04 · 程序化像素水面',
    mine: '我先在一段河道上验证像素水纹的流速和步进频率。铺到整条河后，21 块网格的 UV 不连续，水纹在桥洞和河口的拼接处明显错位。',
    ai: '我用 AI 辅助把采样坐标改为世界空间 XZ，并通过 uniform 同步各段材质参数。回到桥洞和河口检查时，水纹已能连续流过接缝，开关效果前后的绘制次数也保持一致。',
    files: 'voxel_rebirth_material.gd · river.frag',
  },
  {
    tab: '3D 资产减面',
    target: 'pipeline',
    targetLabel: '查看 05 · 角色网格与骨架优化',
    mine: '我先用原始角色跑通 4 组动作，记录大幅度动作下的剪影和关节姿态，作为减面后的对照。随后把单网格预算定在 4 万个三角形，保留一套 52 关节骨架。',
    ai: '我用 AI 辅助编写基于 meshoptimizer 的批处理脚本，完成减面、骨架合并和动画重映射。单网格三角形数减少 92% 后，我逐组回放动作，复核关节变形、衣物穿插和动作衔接。',
    files: 'prepare_interaction_character_model.mjs · interaction_character_report.json',
  },
  {
    tab: '图标与 UI',
    target: 'ui-compare',
    targetLabel: '查看 08 · UI 风格迭代对照',
    mine: '我先搭出背包原型，把图标缩到实际显示的 32 px，检查道具辨识度和文字层级。弹弓的弓臂和火绳枪的枪托在这个尺寸下容易消失，我就用这两件道具测试轮廓。',
    ai: '我用 AI 辅助编写批量试色工具，把 Godot 正交渲染、OpenCV 轮廓提取和 K-means 色板重映射串起来。对照试色稿调整构图后，我在不同分辨率下复核图标和文字的可读性。',
    files: 'render_item_icon_models.gd · scripts/icon-workflow.py',
  },
]

export default function AiTaWorkflow() {
  const [pick, setPick] = useState(0)
  const item = cases[pick]
  return (
    <section className="ai-wrap ai-section" id="ai-ta">
      <Chapter num="01" tag="AI 协同制作 · Codex / Claude Code / Python" title="我主导的 AI 协作" />
      <p className="ta-intro">我先独立搭出最小可运行原型，尽快在实机里验证核心玩法和画面效果。方向确定后，再用 AI 辅助定位瓶颈、优化代码、修复缺陷。最后由我在相同条件下复测，决定保留哪些改动。</p>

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
                <div className="ta-role-tag"><Compass size={16} /><span>我先做原型验证</span></div>
                <p>{item.mine}</p>
              </div>
              <div className="ta-role-card is-ai">
                <div className="ta-role-tag"><Cpu size={16} /><span>AI 辅助优化与修复</span></div>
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
