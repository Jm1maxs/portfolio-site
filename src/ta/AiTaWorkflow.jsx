import { useState } from 'react'
import { ArrowUpRight, CheckCircle2, Compass, Cpu, GraduationCap, ShieldCheck } from 'lucide-react'
import { Chapter, Options } from './UI'
import { section } from '../aigcData'

const loopSteps = [
  ['01', '设计定规', '依托空间、色彩与构图训练，先定画面目标、可读性底线与目标帧预算。'],
  ['02', '拆任务给 AI', '把需求拆成可执行的 Shader、批处理脚本或 Profiling 探针交给 Codex / Claude Code。'],
  ['03', '自动护栏验收', '同机位开关抓帧、Draw Call 统计、P95 帧时间与四元数误差校验，防止 AI 静默翻车。'],
  ['04', '实机审美拍板', '回到真实引擎与移动端视口，逐帧复查光影层次、剪影清晰度与交互流畅度。'],
]

const cases = [
  {
    tab: '风格化 Shader',
    target: 'stylized-render',
    targetLabel: '查看 02 · 风格化渲染 6 组同机位对照',
    lead: '用设计语言拆解画面问题，让 AI 翻译成跨 Forward+ 与 WebGL 2 的 539 行 NPR 后处理着色器',
    mine: '从设计视角锁定 4 个视觉硬约束：斗拱背光面不死黑、夜景暖光只照台阶不糊屋顶、1px 染墨线跳过天空云海、第一人称武器在暗夜中清晰分离。',
    ai: '将约束转译为 stylized_toon_common.gdshaderinc 与 stylized_2d_post.gdshader：实现世界空间六面法线调制、深度重建采样烘焙暖光图、双后端 Reverse-Z/Standard-Z 深度描边与 45° 半调网点。',
    verify: '让 AI 同步编写固定机位开关抓帧脚本，跑出 6 组像素级对照图与渲染统计：全场景仅增 +1 Draw Call、800+ 网格运行时无损适配，逐帧复查后收紧高光保护阈值（0.72–1.02）。',
    files: 'stylized_2d_post.gdshader · stylized_toon_common.gdshaderinc',
  },
  {
    tab: 'Web 帧率排查',
    target: 'performance',
    targetLabel: '查看 03 · Web 帧率优化与 2,561 帧数据',
    lead: '不靠猜瓶颈：指挥 AI 搭建无头 WebGL 2 采样脚本，用真实 P95 与冷启动数据驱动优化',
    mine: '定位玩家在 Web 端首次采矿明显卡顿、8 敌近战偶发掉帧两类体验痛点，要求在不降画质、不改碰撞逻辑的前提下压低长帧。',
    ai: '编写 Edge 无头 WebGL 2 自动采帧脚本（2,561 帧分 5 阶段导出 CSV），并实现加载期粒子材质预热、32 组粒子网格缓存复用与 16m 空间网格静态合批。',
    verify: '每次重启浏览器并禁用磁盘 Shader 缓存重跑对照：首次特效绘制 7136 → 164 ms（-97.7%），重复实例化 162 → 3 ms（-98.1%），主视角 Draw Calls 1391 → 826（-40.6%）。',
    files: 'web_first_mining_2026_12_01.md · web_performance.md',
  },
  {
    tab: '程序化水面',
    target: 'shader',
    targetLabel: '查看 04 · 实时可调 WebGL 2 水面 Shader',
    lead: '面向美术可调参：让 AI 实现无连续 UV 河道的跨网格世界空间像素水纹，并零增绘制调用',
    mine: '21 块河道网格无连续 UV 且接缝明显，明确提出“像素格流动 + 岸边泡沫 + 步进闪光 + Inspector 一键调参”的效果与 +0 Draw Call 预算。',
    ai: '基于世界空间 XZ 坐标量化写出河面着色器与材质注入控制器 voxel_rebirth_material.gd，拖动流速/像素格/泡沫宽度只更新 Uniform，并移植成网页实时演示。',
    verify: '在 1000 × 720 固定机位核验开关前后绘制数恒定（Forward+ 110 / Compatibility 116），并在桥洞和河口实机检查水纹跨缝连续性。',
    files: 'voxel_rebirth_material.gd · river.frag',
  },
  {
    tab: '3D 资产减面',
    target: 'pipeline',
    targetLabel: '查看 05 · 实时 3D 角色与减面报告',
    lead: '把手工重复的减面、合骨架与动作验算写成 AI 维护的 Node.js 自动化管线',
    mine: '制定进引擎硬指标：单角色 50 万面压到 4 万面、4 套分散骨架合并为 1 套 52 根骨骼、贴图转 WebP，同时保证角色剪影和四组动作零拉扯。',
    ai: '用 @gltf-transform 与 meshoptimizer 编写 prepare_interaction_character_model.mjs，自动执行焊接、减面、骨架重映射、贴图压缩与报告输出。',
    verify: '要求 AI 写死 5 时间点四元数符号统一采样校验（最大关节分量差 0.00000276），再在实时 3D 视口回放 4 组动画肉眼检查穿插与变形。',
    files: 'prepare_interaction_character_model.mjs · interaction_character_report.json',
  },
  {
    tab: 'AIGC 批处理',
    target: 'workflow',
    targetLabel: '查看 06 · 道具批处理与 08 · 多端插画适配',
    lead: '把设计审美变成可控参数：用 OpenCV 轮廓、K-means 色板与安全区标尺约束 AIGC 产出',
    mine: '拒绝“抽卡式”不可控 AI 画面：用设计专业把控 32px 背包图标剪影辨识度、整套道具色彩统一性，以及横竖屏加载图 65% 主体安全区与 22% 底部 UI 留白。',
    ai: '编写 Godot 离屏正交渲染脚本、Python/OpenCV Canny+Alpha 轮廓融合、K-means 插画取色重映射网页工具及 ComfyUI ControlNet 批量实验包。',
    verify: '固定正交相机、切到 32px 实际背包尺寸检查弹弓弓臂与枪管细线，并用 PC 16∶9 + 手机 9∶19.5 双端实机套壳验证动态 UI 无遮挡。',
    files: 'render_item_icon_models.gd · scripts/icon-workflow.py',
  },
]

export default function AiTaWorkflow() {
  const [pick, setPick] = useState(0)
  const item = cases[pick]
  return (
    <section className="ai-wrap ai-section" id="ai-ta">
      <Chapter num="01" tag="中国矿业大学（211）设计类在读 · AI × TA 实战方法论" title="如何用 AI 完成 TA 的活" />

      <div className="ta-edu-banner">
        <div className="ta-edu-pill">
          <GraduationCap size={17} />
          <span>中国矿业大学（211）· 设计类本科在读</span>
        </div>
        <p>
          我的底色不是纯图形学程序员，而是<strong>211 设计类在读生</strong>：强项在于对空间尺度、明暗层次、色彩秩序与玩家视觉可读性的判断。
          在真实引擎开发里，我把 <strong>Codex / Claude Code / Python / AIGC</strong> 当作执行引擎——<strong>由我把设计直觉转译成量化约束，由 AI 编写 Shader、批处理工具与性能探针，再通过自动化回归与同机位实机截图闭环验收</strong>，把设计想法真正落地成高帧率、可复现的技术美术成果。
        </p>
      </div>

      <div className="ta-loop-grid" aria-label="AI 辅助 TA 四步工作闭环">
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
            <h3>五大 TA 场景：人负责什么，AI 负责什么？</h3>
            <small>切换下方真实项目模块，查看完整的人机协作分工与防翻车验收方式</small>
          </div>
          <Options label="选择 TA 协作场景" options={cases.map(c => c.tab)} value={pick} onChange={setPick} />
        </div>

        <div className="ta-matrix-body" aria-live="polite">
          <p className="ta-matrix-lead">{item.lead}</p>
          <div className="ta-roles-grid">
            <div className="ta-role-card is-mine">
              <div className="ta-role-tag"><Compass size={16} /><span>我负责 · 设计判断与约束</span></div>
              <p>{item.mine}</p>
            </div>
            <div className="ta-role-card is-ai">
              <div className="ta-role-tag"><Cpu size={16} /><span>AI 执行 · 代码与管线落地</span></div>
              <p>{item.ai}</p>
            </div>
            <div className="ta-role-card is-check">
              <div className="ta-role-tag"><ShieldCheck size={16} /><span>验收闭环 · 量化与实机复查</span></div>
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
