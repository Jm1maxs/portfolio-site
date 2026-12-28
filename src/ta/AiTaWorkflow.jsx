import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, Compass, Cpu, ShieldCheck } from 'lucide-react'
import { Chapter, Options } from './UI'
import { section } from '../aigcData'

const loopSteps = [
  ['01', '明确目标与约束', '先结合构图、明暗与可读性需求，整理清楚要解决的视觉问题和帧率预算。'],
  ['02', '拆解协作实现', '将具体模块拆分为 Shader、资产批处理脚本与采样工具，配合 Codex / Claude Code 完成编写。'],
  ['03', '数据与抓帧核验', '同步产出固定机位对照图、Draw Call 统计、P95 帧时间与四元数误差报告，核对每次改动。'],
  ['04', '实机复查迭代', '回到 Godot 实机与手机视口逐项查看光影层次、剪影表现和实际手感，再微调参数。'],
]

const cases = [
  {
    tab: '风格化 Shader',
    target: 'stylized-render',
    targetLabel: '查看 02 · 风格化渲染 6 组同机位对照',
    lead: '把画面观察拆解为具体参数，配合 AI 实现跨 Forward+ 与 WebGL 2 的 539 行 NPR 后处理着色器',
    mine: '实机检查后整理出 4 处需要改善的视觉问题：斗拱背光面偏灰暗、夜景暖光容易泛白屋顶、描边在天空云海处产生杂线，以及第一人称武器在暗夜背景中辨识度不足。',
    ai: '配合 Codex / Claude Code 编写 stylized_toon_common.gdshaderinc 与 stylized_2d_post.gdshader，实现世界空间六面法线调制、深度重建采样烘焙暖光图、双后端深度描边与 45° 半调网点。',
    verify: '同步编写了固定机位开关抓帧脚本，导出 6 组像素级对照图与渲染统计：全场景新增 +1 Draw Call、800+ 网格运行时无损适配，并据此将高光保护区间收紧至 0.72–1.02。',
    files: 'stylized_2d_post.gdshader · stylized_toon_common.gdshaderinc',
  },
  {
    tab: 'Web 帧率排查',
    target: 'performance',
    targetLabel: '查看 03 · Web 帧率优化与 2,561 帧数据',
    lead: '借助 AI 搭建无头 WebGL 2 采样脚本，依据 P95 帧时间与冷启动数据定位并排查卡顿',
    mine: '在实机试玩中发现 Web 端首次采矿有明显停顿、8 敌近战存在偶发长帧，希望在不降低画面观感、不改动碰撞逻辑的前提下改善帧时间表现。',
    ai: '借助 AI 编写 Edge 无头 WebGL 2 自动采帧脚本（2,561 帧分 5 阶段导出 CSV），并陆续实现了加载期粒子材质预热、32 组粒子网格缓存复用与 16m 空间网格静态合批。',
    verify: '在重启浏览器且禁用磁盘着色器缓存的条件下复测：首次特效绘制由 7136 降至 164 ms（-97.7%），重复实例化由 162 降至 3 ms（-98.1%），主视角 Draw Calls 由 1391 降至 826（-40.6%）。',
    files: 'web_first_mining_2026_12_01.md · web_performance.md',
  },
  {
    tab: '程序化水面',
    target: 'shader',
    targetLabel: '查看 04 · 实时可调 WebGL 2 水面 Shader',
    lead: '针对 21 块无连续 UV 的河道网格，借助 AI 编写世界空间像素水纹并保持零新增绘制调用',
    mine: '原河道由 21 块独立网格拼接且缺少连续 UV，需要实现跨接缝的像素流动、岸边泡沫和步进闪光，并希望能在 Godot Inspector 中直接微调参数、不增加额外 Draw Call。',
    ai: '配合 AI 基于世界空间 XZ 坐标量化完成了河面着色器与材质控制器 voxel_rebirth_material.gd，拖动流速、像素格与泡沫宽度时仅更新 Uniform，并将其移植为网页端实时演示。',
    verify: '在 1000 × 720 固定机位对比开关前后绘制次数（Forward+ 均为 110 次，Compatibility 均为 116 次），并在桥洞和河口实机检查了水纹跨缝的连续性。',
    files: 'voxel_rebirth_material.gd · river.frag',
  },
  {
    tab: '3D 资产减面',
    target: 'pipeline',
    targetLabel: '查看 05 · 实时 3D 角色与减面报告',
    lead: '将重复的减面、合骨架与动画检查整理为 Node.js 批处理脚本，方便资产反复迭代',
    mine: '整理出角色进引擎的目标规格：单网格由 50 万面降至 4 万面、4 套分散骨架合并为 1 套 52 根骨骼、贴图转 WebP，并尽量保留正面剪影与四组动作的原有姿态。',
    ai: '借助 AI 基于 @gltf-transform 与 meshoptimizer 编写 prepare_interaction_character_model.mjs，自动执行焊接、减面、骨架重映射、贴图压缩并生成 JSON 报告。',
    verify: '在脚本中加入 5 个时间点的四元数符号统一采样核对（报告记录最大关节分量差 0.00000276），再在网页 3D 视口回放 4 组动画人工检查穿插与轮廓细节。',
    files: 'prepare_interaction_character_model.mjs · interaction_character_report.json',
  },
  {
    tab: 'AIGC 批处理',
    target: 'workflow',
    targetLabel: '查看 06 · 道具批处理与 08 · 多端插画适配',
    lead: '结合 OpenCV 轮廓、K-means 色板与多端安全区参考线，辅助道具图标与加载图的一致性落地',
    mine: '在道具图标和加载页制作中，重点关注 32px 背包尺寸下的剪影识别度、整套道具的色彩统一，以及同一张加载插画在横屏 16∶9 与竖屏 9∶19.5 下能否保住视觉主体与底部 UI 空间。',
    ai: '借助 AI 编写了 Godot 离屏正交渲染脚本、Python/OpenCV Canny 与 Alpha 轮廓融合脚本、K-means 插画取色重映射工具以及 ComfyUI ControlNet 批量实验模板。',
    verify: '通过固定正交相机、32px 实际背包缩略检查弹弓弓臂与枪管细线，并对照 PC 与手机两套实机加载截图确认主体位置和进度条无遮挡。',
    files: 'render_item_icon_models.gd · scripts/icon-workflow.py',
  },
]

export default function AiTaWorkflow() {
  const [pick, setPick] = useState(0)
  const item = cases[pick]
  return (
    <section className="ai-wrap ai-section" id="ai-ta">
      <Chapter num="01" tag="AI 协同实录 · Codex / Claude Code / AIGC" title="AI 协同 TA 实践" />

      <div className="ta-loop-grid" aria-label="AI 协同开发四步记录">
        {loopSteps.map(([num, title, desc]) => (
          <article key={num} className="ta-loop-card">
            <span>{num}</span>
            <h3>{title}</h3>
            <p>{desc}</p>
          </article>
        ))}
      </div>

      <div className="ta-matrix">
        <div className="ai-row ta-matrix-head">
          <div>
            <h3>项目中的 AI 协同分工记录</h3>
            <small>切换下方模块，查看各环节的视觉目标设定、AI 辅助实现与实机核验结果</small>
          </div>
          <Options label="选择 TA 协作模块" options={cases.map(c => c.tab)} value={pick} onChange={setPick} />
        </div>

        <div className="ta-matrix-body" aria-live="polite">
          <p className="ta-matrix-lead">{item.lead}</p>
          <div className="ta-roles-grid">
            <div className="ta-role-card is-mine">
              <div className="ta-role-tag"><Compass size={16} /><span>视觉与目标设定</span></div>
              <p>{item.mine}</p>
            </div>
            <div className="ta-role-card is-ai">
              <div className="ta-role-tag"><Cpu size={16} /><span>AI 辅助实现</span></div>
              <p>{item.ai}</p>
            </div>
            <div className="ta-role-card is-check">
              <div className="ta-role-tag"><ShieldCheck size={16} /><span>实机核验结果</span></div>
              <p>{item.verify}</p>
            </div>
          </div>
          <div className="ta-matrix-foot">
            <span><CheckCircle2 size={15} /> <code>{item.files}</code></span>
            <a href={section(item.target)} className="ta-link">{item.targetLabel} <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </div>
    </section>
  )
}
