import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpRight, Box, Gauge, Layers, Plus, Timer } from 'lucide-react'
import { Chapter, Options } from './UI'
import { renderPairs, section } from '../aigcData'

// Aggregates from the hardware-accelerated Edge run (2026-12-14).
// Sample interval = time between frame_post_draw callbacks, without a GPU fence.
const phases = [
  { label: '白天', frames: 423, fps: 105.8, mean: 9.45, p50: 9.105, p95: 13.255, draws: 454.31, cpu: 3.87, physics: 1.52 },
  { label: '夜间空场', frames: 409, fps: 102.5, mean: 9.76, p50: 9.595, p95: 13.265, draws: 444.95, cpu: 3.83, physics: 2.33 },
  { label: '8 敌追击', frames: 530, fps: 88.6, mean: 11.29, p50: 9.475, p95: 17.775, draws: 452.82, cpu: 4.09, physics: 12.84 },
  { label: '8 敌转向', frames: 588, fps: 97.8, mean: 10.22, p50: 7.835, p95: 19.030, draws: 232.86, cpu: 2.72, physics: 15.37 },
  { label: '8 敌近战', frames: 611, fps: 102.1, mean: 9.79, p50: 8.125, p95: 20.175, draws: 407.56, cpu: 3.49, physics: 19.11 },
]
const csv = [
  '场景,采样帧数,平均 FPS,平均提交间隔 ms,P50 ms,P95 ms,平均 Draw Calls,平均渲染 CPU ms,平均物理处理 ms',
  ...phases.map(p => [p.label,p.frames,p.fps,p.mean,p.p50,p.p95,p.draws,p.cpu,p.physics].join(',')),
].join('\r\n')
const ms = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format
const intFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format
const ratio = n => (100 * n / 22) + '%'

export function Highlights() {
  return (
    <section id="highlights" aria-label="技术案例速览" className="ai-wrap ta-highlights">
      {[
        ['stylized-render', renderPairs.length + ' 组', 'NPR 同机位对照 · +1 DC', Layers],
        ['performance', phases[0].fps + ' FPS', 'WebGL 2 · 白天均值', Gauge],
        ['warmup', '−97.7%', '粒子首绘 · 隔离测试', Timer],
        ['pipeline', '−92%', '单网格三角形数', Box],
      ].map(([id, amount, label, Icon], i) => (
        <motion.a
          key={label}
          href={section(id)}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -4 }}
        >
          <div><Icon size={24} strokeWidth={1.6}/><ArrowUpRight size={18}/></div>
          <strong>{amount}</strong>
          <span>{label}</span>
        </motion.a>
      ))}
    </section>
  )
}

function FrameProfile() {
  const [target, setTarget] = useState(0)
  const fps = [90, 60][target]
  const budget = 1000 / fps
  const over = phases.filter(p => p.p95 > budget).length
  return (
    <>
      <div className="ai-row ta-profile-head">
        <div>
          <h3>WebGL 2 帧提交间隔分布</h3>
          <small>Edge · RTX 4060 Laptop · 1280 × 720 · 100% 原生清晰度</small>
        </div>
        <Options label="目标帧率" options={['90 FPS', '60 FPS']} value={target} onChange={setTarget}/>
      </div>
      <figure className="ta-chart" style={{'--budget': ratio(budget)}}>
        <div className="ta-stat-line ta-axis"><span>测试负载</span><span>平均 FPS</span><span>P50 / <b>P95</b> · ms</span><span>P95 判定</span></div>
        {phases.map(p =>
          <div key={p.label} className="ta-stat-line">
            <span>{p.label}</span><strong>{p.fps.toFixed(1)}</strong>
            <div className="ta-time">
              <div className="ta-band" aria-hidden="true">
                <i style={{ width: ratio(p.p95) }} /><i style={{ width: ratio(p.p50) }} />
              </div>
              <span>{ms(p.p50)} <em>/</em> <b>{ms(p.p95)}</b></span>
            </div>
            <span className={p.p95 > budget ? 'ta-over' : 'ta-within'}>{p.p95 > budget ? '超出' : '达标'}</span>
          </div>)}
        <figcaption aria-live="polite">
          <span>{fps} FPS 预算 {ms(budget)} ms</span>
          <span>{over} / {phases.length} 组 P95 超出预算</span>
        </figcaption>
      </figure>
      <div className="ai-insight ta-reading">
        <div><h3>8 敌近战的长帧定位</h3><small>611 帧 · 14 次攻击 · 4 次受击</small></div>
        <p>近战平均 102.1 FPS，但约 5% 的帧提交间隔超过 20.18 ms。对比夜间空场，渲染 CPU 均值从 3.83 ms 降至 3.49 ms，而物理处理均值从 2.33 ms 跳升至 19.11 ms——说明渲染侧已大幅减负，剩余卡顿重心已转移到敌人 AI 与物理更新。</p>
      </div>
      <details className="ai-prompt ta-method">
        <summary>采样方法、硬件环境与分项数据 <Plus size={17}/></summary>
        <p>2026.12.14 · Godot 4.7.2 Compatibility，Edge 无头浏览器启用 WebGL 2 硬件加速，ANGLE / D3D11，DPR 1，MSAA 关闭，物理更新 30 Hz。固定随机种子与玩家起点，预热结束后采集五个阶段，共 2,561 帧。</p>
        <p>按相邻 frame_post_draw 回调的时间差统计，平均 FPS 取 1000 除以平均间隔（ms）。P50 为中位数，P95 为第 95 百分位。切换目标帧率仅改变预算参考线。采样未插入 GPU Fence，Web GPU 计时不可用。各 CPU 计时的更新周期不同，不能直接相加。</p>
        <div className="ta-data-scroll" tabIndex={0} role="region" aria-label="WebGL 2 分项数据">
          <table>
            <thead><tr><th>负载</th><th>帧数</th><th>平均帧时间</th><th>Draw Calls</th><th>渲染 CPU</th><th>物理处理</th></tr></thead>
            <tbody>{phases.map(p => <tr key={p.label}><th scope="row">{p.label}</th><td>{p.frames}</td><td>{ms(p.mean)} ms</td><td>{p.draws}</td><td>{ms(p.cpu)} ms</td><td>{ms(p.physics)} ms</td></tr>)}</tbody>
          </table>
        </div>
        <a className="ta-link" download="webgl2-frame-profile-20261214.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv)}>下载分阶段统计 · CSV <ArrowDownToLine size={17}/></a>
      </details>
    </>
  )
}

const runs = [[7135.975, 164.295], [7384.695, 165.880], [6887.255, 162.710]]
const cases = [
  {
    title: 'Shader 预热', heading: '首次采矿 7 秒冻结 → 加载期粒子预热', unit: ' ms', decimals: 2,
    labels: ['仅预热建造网格', '追加粒子发射器预热'], pairs: runs, scale: 7500, metric: 'WebGL 2 · 首次特效绘制耗时',
    issue: '浏览器中虽然提前 preload 了破块场景，但未覆盖 CPUParticles3D 的原生材质管线，导致玩家第一次采矿时触发 WebGL 2 同步编译，画面直接冻结超过 7 秒。',
    solution: '在加载阶段把碎块和粉尘发射器放在相机近裁剪面前，以可见尺寸参与 3 帧真实绘制后再释放，同时隔离特效根节点不占用玩法预算，把编译开销前移到加载期。',
    method: '2026.12.01 · RTX 4060 Laptop，Edge WebGL 2 / ANGLE D3D11，1280 × 720。每轮使用新浏览器进程并禁用磁盘着色器缓存。独立导出场景排除地图生成与敌人模拟，测量首次采矿特效的绘制等待。', source: 'web_first_mining_2026_12_01.md',
  },
  {
    title: '资源复用', heading: '重复破块停顿 → 32 组网格与默认材质缓存', unit: ' ms', decimals: 2,
    labels: ['逐次新建资源', '复用几何与默认材质'], pairs: [[161.646, 2.993]], scale: 170, metric: 'WebGL 2 · 重复实例化首绘耗时',
    issue: '完成冷启动预热后，每次采矿新建破块特效仍会产生约 162 ms 的主线程绘制等待，连续挥镐时体感发涩。',
    solution: '在 block_break_effect.gd 中按精确尺寸缓存最多 32 组碎块与粉尘网格，复用默认材质，仅对自定义矿石颜色保留独立材质避免串色。',
    method: '2026.12.01 · Edge WebGL 2，RTX 4060 Laptop，1280 × 720。两组均已完成 6 个对象、3 帧预热，分别对四次特效实例化的首绘等待取均值。该组与冷启动预热使用独立基线，降幅不能叠加。', source: 'web_smoothness_2026_12_01.md',
  },
  {
    title: '主场景合批', heading: '8,592 材质面过载 → 离线顶点色合批与地标保护', unit: ' DC', decimals: 0,
    labels: ['原始主场景', '离线合并兼容材质后'], pairs: [[4452, 583]], scale: 4700, metric: 'D3D12 1080p · 白天平均 Draw Calls',
    issue: '主园原始场景存在 8,592 个仅底色不同的材质面，导致白天单帧绘制调用高达 4,452 次；直接全图降 LOD 又会把寺庙里的佛像本体削空。',
    solution: '离线将兼容不透明材质合并并把底色写入顶点色，材质面从 8,592 降至 966（−88.8%），1080p 白天均帧从 156.8 提至 326.1 FPS；同时单独拆出寺庙佛像、莲座与背光 20 个部件保留基础索引。',
    method: '2026.11.27 / 11.30 · RTX 4060 Laptop，Godot 4.7.2 D3D12 Forward+，1920 × 1080，每组 32 秒有效采样。佛像保护覆盖 39,516 个三角形，14–65 m 及最粗 LOD 实机截图核验均保持完整。', source: 'mainpark_performance.md',
  },
  {
    title: 'Web 空间分块', heading: '654 块铺装碎网格 → 16 m 空间分块离线合批', unit: ' DC', decimals: 0,
    labels: ['Web 合批前', '16 m 空间分块合批后'], pairs: [[1391, 826]], scale: 1500, metric: '原生 Compatibility · 主视角 Draw Calls',
    issue: '主园地基有 654 个独立破损铺装网格，在 WebGL 2 路径提交负担重；若整图合为一个大网格，又会导致背向视锥剔除失效、河岸碰撞与小地图异常。',
    solution: '在 Web 导出插件中按 16 m 空间格将 654 块静态铺装合并为 25 个批次，关闭源节点渲染层但保留原碰撞与导航几何，并标为小地图排除项；渲染 CPU 均值从 5.84 降至 3.67 ms，反向视角仍维持 ~130 DC。',
    method: '2026.11.30 · Godot 原生 Compatibility / OpenGL，RTX 4060 Laptop，1152 × 648，每视角预热 2 秒、采样 8 秒。最终导出包通过 10,276 项地图回归与 PCK 回读验证 25 个批次生效。', source: 'web_performance.md',
  },
  {
    title: '入场分帧', heading: '恢复 100% 清晰度后的主线程尖峰 → 4.5 ms 分帧适配', unit: ' ms', decimals: 2,
    labels: ['一次性全量适配', '4.5 ms 帧预算切片'], pairs: [[107.98, 4.608]], scale: 115, metric: 'CPU 基准 · 3,000 网格单帧最大阻塞',
    issue: 'Web 端恢复原生高清屏与 100% 3D 分辨率后，场景入场一次性遍历数千网格执行风格化材质适配，3,000 个网格连续卡住主线程达 108 ms。',
    solution: '将首次材质适配队列改为每帧 4.5 ms 软预算分帧推进，并取消准备期重复全树扫描。3,000 网格单次阻塞峰值压至 4.61 ms（1,000 网格从 35.22 降至 4.56 ms）。',
    method: '2026.12.01 · 使用独立 StandardMaterial3D 的 1,000 / 3,000 网格做 AB/BA 交替各 4 轮实测；总 CPU 时间基本持平（+3.7%），收益在于打散连续主线程阻塞。', source: 'web_quality_2026_12_01.md',
  },
  {
    title: 'CPU 热点', heading: '矿场光场、游客与导航 CPU 开销 → 原生查找与空间格', unit: ' ms', decimals: 2,
    labels: ['GDScript 逐格扫描', 'PackedByteArray 原生查找'], pairs: [[63.57, 1.89]], scale: 68, metric: '矿场 131.9 万格 · 光源扫描 CPU 耗时',
    issue: '非渲染路径同样存在明显掉帧：矿场 131.9 万格光场逐格扫描耗 63.6 ms；96 名白天游客两两判距达 29 万次；导航地面光带冷更新单帧耗 9 ms。',
    solution: '光场扫描改用原生 PackedByteArray.find()，耗时降 97.0%；游客与寻路引入 XZ 空间格，96 人循环快 3.01 倍；导航光带缓存地面变换并限制每帧最多采 4 个冷格，走动刷新从 1.12 降至 0.27 ms。',
    method: '2026.12.01 / 12.11 · 矿场光场取真实 QuarryMap 263×44×114 网格做 4 轮交替并逐字节核对光场相等；游客对照 6 组 AB/BA 确认最终状态一致；导航挂载真实 Web PCK 通过 75 项回归。', source: 'web_smoothness_2026_12_01.md',
  },
]

const portingCases = [
  {
    num: '01',
    title: '跨后端深度反转与后处理分级',
    issue: 'Forward+ 中天空深度接近 0，移植到 Web Compatibility（WebGL 2）后变为接近 1，导致远景云海边缘全屏冒黑线；全屏双边滤波在浏览器端采样开销也过高。',
    fix: '在着色器里按渲染后端宏分流天空深度判定；Web 路径裁掉双边滤波并将静态阴影改为对角线 2-Tap PCF，保住空气透视与核心描边层次。',
  },
  {
    num: '02',
    title: '不降画质保清晰度与导出缓存陷阱',
    issue: '早期靠降 3D 分辨率换 Web 帧率导致画面发糊；导出包体积逼近 500 MiB 上限，且导出插件的缓存散列漏掉自定义版本号，合批一度未打进最终 index.pck。',
    fix: '恢复 100% 原生清晰度与高清屏适配；导出时裁剪无用 shadow_mesh 将整包压至 ~394 MiB，并将插件版本号写入缓存键，在独立快照构建末尾强制回读 PCK 校验 900+ 依赖与合批批次。',
  },
  {
    num: '03',
    title: 'WebGL 2 编译卡顿与 GPU 计时盲区',
    issue: '资源 preload 不会触发 WebGL 2 着色器编译，导致首次特效卡死；且浏览器环境下引擎 GPU 计时监视器恒返回 0，不能照搬桌面端分析手段。',
    fix: '写无头 Edge 自动化脚本（禁用磁盘着色器缓存），用 frame_post_draw 提交间隔和 P95 抓长帧；同时离线校验着色器配对，剔除未使用的聚光灯变体。',
  },
  {
    num: '04',
    title: '渲染减负后暴露的夜间物理长帧（进行中）',
    issue: '8 敌近战场景下 WebGL 2 均帧已到 102.1 FPS，但 P95 仍有 20.18 ms；对比空场发现渲染 CPU 仅 3.49 ms，物理处理却升至 19.11 ms。',
    fix: '挂载真实 Web PCK 做无头消融实验，逐项关闭 AI tick、单位物理移动与行为树拆出耗时占比，锁定后续优化方向在寻路与物理移动查询而非继续压画质。',
  },
]

function formatValue(val, decimals, unit) {
  if (decimals === 0) return intFmt(val) + unit
  return val.toFixed(decimals) + unit
}

function Optimizations() {
  const [index, setIndex] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    const reset = () => {
      if (location.hash === section('warmup')) { setIndex(0); setRun(0) }
    }
    window.addEventListener('hashchange', reset)
    return () => window.removeEventListener('hashchange', reset)
  }, [])
  const item = cases[index]
  const pair = item.pairs[run]
  return (
    <div className="ta-cases" id="warmup">
      <div className="ai-row">
        <h3>六个实测优化案例（问题 → 方案 → 数据）</h3>
        <Options label="优化案例" options={cases.map(c => c.title)} value={index} onChange={i => {setIndex(i); setRun(0)}}/>
      </div>
      <div className="ai-split ta-perf">
        <div>
          {item.pairs.length > 1 && <Options label="测量轮次" options={['两轮平均','第一轮','第二轮']} value={run} onChange={setRun}/>}
          <figure aria-label={item.metric} aria-live="polite">
            {pair.map((t,i) =>
              <div key={item.labels[i]}>
                <div className="ai-row"><span>{item.labels[i]}</span><strong>{formatValue(t, item.decimals, item.unit)}</strong></div>
                <div className="ta-track"><i style={{width: (t / item.scale * 100) + '%'}} /></div>
              </div>)}
            <figcaption><b>−{((1 - pair[1]/pair[0])*100).toFixed(1)}%</b>{item.metric}</figcaption>
          </figure>
        </div>
        <div key={item.title} className="ta-case-detail">
          <h3>{item.heading}</h3>
          <p className="ta-case-line"><strong>遇到的问题：</strong>{item.issue}</p>
          <p className="ta-case-line"><strong>解决方案：</strong>{item.solution}</p>
          <details className="ai-prompt"><summary>查看对照实验条件与口径 <Plus size={17}/></summary>
            <p>{item.method}</p><code>{item.source}</code>
          </details>
        </div>
      </div>
    </div>
  )
}

function WebPortingNotes() {
  return (
    <div className="ta-porting">
      <div className="ta-subhead">
        <div>
          <h3>Web 移植中的具体问题与处理</h3>
          <small>从桌面端 Forward+ 移植到浏览器 WebGL 2 过程中实际踩过的坑与对应解法</small>
        </div>
      </div>
      <div className="ta-port-grid">
        {portingCases.map(item => (
          <article key={item.num} className="ta-port-card">
            <div className="ta-port-head">
              <span>{item.num}</span>
              <h4>{item.title}</h4>
            </div>
            <p><strong>问题：</strong>{item.issue}</p>
            <p><strong>处理：</strong>{item.fix}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

export function Performance() {
  return (
    <section className="ai-wrap ai-section" id="performance">
      <Chapter num="03" title="性能与 Web 移植案例" tag="性能排查 · Forward+ 到 WebGL 2 移植实录" />
      <p className="ta-intro">把 Godot 4.7 的 3D 场景移植到浏览器 WebGL 2，并坚持不靠降分辨率换帧率，过程中遇到了着色器编译卡顿、材质面过载、跨后端深度反转和物理长帧等问题。以下记录各项实测排查过程与解法。</p>
      <FrameProfile />
      <Optimizations />
      <WebPortingNotes />
    </section>
  )
}
