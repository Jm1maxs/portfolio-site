import { useEffect, useState } from 'react'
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
const ratio = n => (100 * n / 22) + '%'

export function Highlights() {
  return (
    <section id="highlights" aria-label="技术案例速览" className="ai-wrap ta-highlights">
      {[
        ['stylized-render', renderPairs.length + ' 组', 'NPR 同机位对照 · +1 DC', Layers],
        ['performance', phases[0].fps + ' FPS', 'WebGL 2 · 白天均值', Gauge],
        ['warmup', '−97.7%', '粒子首绘 · 隔离测试', Timer],
        ['pipeline', '−92%', '单网格三角形数', Box],
      ].map(([id, amount, label, Icon]) =>
        <a key={label} href={section(id)}><div><Icon size={24} strokeWidth={1.6}/><ArrowUpRight size={18}/></div><strong>{amount}</strong><span>{label}</span></a>)}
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
          <h3>帧提交间隔分布</h3>
          <small>Edge · RTX 4060 Laptop · 1280 × 720 · 100% 渲染比例</small>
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
        <div><h3>8 敌近战的长帧分析</h3><small>611 帧 · 14 次攻击 · 4 次受击</small></div>
        <p>近战平均 102.1 FPS，但约 5% 的帧提交间隔超过 20.18 ms。对比夜间空场，物理处理均值从 2.33 ms 升至 19.11 ms，渲染 CPU 均值从 3.83 ms 降至 3.49 ms。下一步用逐函数采样排查寻路与物理更新。</p>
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
    title: 'Shader 预热', heading: '粒子材质变体预热', unit: ' ms',
    labels: ['仅预热建造网格', '追加粒子发射器'], pairs: runs, scale: 7500, metric: 'WebGL 2 · 首次特效绘制耗时',
    body: '资源预加载未覆盖 CPUParticles3D 首次绘制触发的着色器编译。我在加载阶段实例化碎块和粉尘发射器，让两个材质变体参与 3 帧真实绘制，再释放预热实例。编译开销前移到加载阶段。',
    method: '2026.12.01 · RTX 4060 Laptop，Edge WebGL 2 / ANGLE D3D11，1280 × 720。每轮使用新浏览器进程，禁用磁盘着色器缓存。独立导出场景排除地图生成与敌人模拟，测量首次采矿特效的绘制等待。', source: 'web_first_mining_2026_12_01.md',
  },
  {
    title: '资源复用', heading: '粒子网格与材质缓存', unit: ' ms',
    labels: ['逐次创建资源', '复用几何与默认材质'], pairs: [[161.646, 2.993]], scale: 170, metric: 'WebGL 2 · 重复实例化首绘耗时',
    body: '预热后，新建特效仍有约 162 ms 的绘制等待。我按几何尺寸缓存最多 32 组网格，复用默认材质，为自定义矿石颜色保留独立材质，避免实例间的颜色串扰。',
    method: '2026.12.01 · Edge WebGL 2，RTX 4060 Laptop，1280 × 720。两组均已完成 6 个对象、3 帧预热。分别对四次特效实例化的首绘等待取均值。该组与冷启动预热使用独立基线，降幅不能叠加。', source: 'web_smoothness_2026_12_01.md',
  },
  {
    title: '静态合批', heading: '按空间网格合并静态几何', unit: '',
    labels: ['合批前', '空间分块合批后'], pairs: [[1391, 826]], scale: 1500, metric: '原生 OpenGL · 主视角 Draw Calls',
    body: '在 Web 导出阶段按 16 m 空间网格，将 654 个铺装网格合并为 25 个批次。保留 659,232 个基础三角形和原碰撞体，关闭源节点渲染层。反向视角维持约 130 次绘制，保留视锥剔除粒度。',
    method: '2026.11.30 · Godot 原生 Compatibility / OpenGL，RTX 4060 Laptop，1152 × 648。每视角预热 2 秒，采样 8 秒。主视角渲染 CPU 均值 5.84 → 3.67 ms。图中为该视角的近似总绘制次数，Web 导出包另行回读验证批次数量。', source: 'web_performance.md',
  },
]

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
        <h3>渲染开销的分项优化</h3>
        <Options label="优化策略" options={cases.map(c => c.title)} value={index} onChange={i => {setIndex(i); setRun(0)}}/>
      </div>
      <div className="ai-split ta-perf">
        <div>
          {item.pairs.length > 1 && <Options label="测量轮次" options={['两轮平均','第一轮','第二轮']} value={run} onChange={setRun}/>}
          <figure aria-label={item.metric} aria-live="polite">
            {pair.map((t,i) =>
              <div key={item.labels[i]}>
                <div className="ai-row"><span>{item.labels[i]}</span><strong>{item.unit ? t.toFixed(3) : '≈ ' + t}{item.unit}</strong></div>
                <div className="ta-track"><i style={{width: (t / item.scale * 100) + '%'}} /></div>
              </div>)}
            <figcaption><b>−{((1 - pair[1]/pair[0])*100).toFixed(1)}%</b>{item.metric}</figcaption>
          </figure>
        </div>
        <div key={item.title}>
          <h3>{item.heading}</h3>
          <p>{item.body}</p>
          <details className="ai-prompt"><summary>查看对照实验条件 <Plus size={17}/></summary>
            <p>{item.method}</p><code>{item.source}</code>
          </details>
        </div>
      </div>
    </div>
  )
}

export function Performance() {
  return (
    <section className="ai-wrap ai-section" id="performance">
      <Chapter num="03" title="Web 帧率优化" tag="WebGL 2 · AI 辅助性能剖析与帧预算验收" />
      <p className="ta-intro">为了兼顾画面表现与浏览器端流畅度，我结合 60/90 FPS 帧预算与复现场景，借助 AI 编写了无头 WebGL 2 采帧脚本、粒子预热与 16m 空间合批，并通过禁用缓存重跑数据核对各项优化前后的变化。</p>
      <FrameProfile />
      <Optimizations />
    </section>
  )
}
