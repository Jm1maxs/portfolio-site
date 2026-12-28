import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowLeft, ArrowUpRight, Box, ChevronLeft, ChevronRight,
  Expand, GraduationCap, Grid2X2, Mail, MoveHorizontal, Pause, Play, Plus, X,
} from 'lucide-react'
import {
  art, gallery, home, moreWork, playlog, renderPairs, section, snippets, studies,
} from './aigcData.js'
import ContactModal from './components/mira/ContactModal.jsx'
import { ContactButton, FadeIn, LiveProjectButton, Magnet, ScrollProgressBar } from './components/mira/Primitives.jsx'

import { Chapter, Options } from './ta/UI'
import AiTaWorkflow from './ta/AiTaWorkflow'
import IconLab from './ta/IconLab'
import ModelPreview from './ta/ModelPreview'
import WaterLab from './ta/WaterLab'
import { Highlights, Performance } from './ta/Proof'
import './styles/technical.css'

const chapters = [
  ['ai-ta', 'AI × TA'], ['stylized-render', '风格化渲染'], ['performance', 'Web 性能'],
  ['shader', '水面 Shader'], ['pipeline', '3D 资产'], ['workflow', 'AI 工作流'],
  ['ai-coding', '工具开发'], ['illustration', '插画适配'], ['gallery', '实机画廊'],
]

function ChapterLinks({ active }) {
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    if (!open) return
    function dismiss(e) {
      if (e.key === 'Escape') { setOpen(false); menu.current?.querySelector('button').focus() }
      if (e.type === 'pointerdown' && !menu.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [open])
  function link([id, name]) {
    return <a key={id} href={section(id)} className={active === id ? 'is-active' : ''}
      aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>{name}</a>
  }
  return <>
    {chapters.map(link)}
    <div className="ta-menu" ref={menu} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>目录 <Plus size={15}/></button>
      {open && <div>{chapters.map(link)}</div>}
    </div>
  </>
}

function Navigation({ contact }) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const update = () => {
      const visible = chapters.filter(([id]) => document.getElementById(id).getBoundingClientRect().top < innerHeight * .38)
      setActive(visible.at(-1)?.[0] || '')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  return (
    <>
      <nav className="mira-nav ai-nav" aria-label="专页导航">
        <a href={home}><ArrowLeft size={19} />计铭一主页</a>
        <ChapterLinks />
      </nav>
      <AnimatePresence>
        {active && (
          <motion.nav className="mira-float-nav ai-dock" aria-label="快捷导航"
            initial={{ opacity: 0, y: -20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20 }} transition={{ duration: .22 }}>
            <a href={home} aria-label="计铭一主页"><ArrowLeft size={16} /></a>
            <ChapterLinks active={active} />
            <button className="mira-float-nav__cta" onClick={contact}>联系我</button>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}

function Hero({ contact }) {
  const [wire, setWire] = useState(false)
  const reduced = useReducedMotion()
  const actor = useRef(null)
  const inView = useInView(actor)
  const [autoplay, setAutoplay] = useState(!reduced)
  const [ready, setReady] = useState(false)
  function toggleWire() {
    if (!ready) return
    setAutoplay(false)
    setWire(value => !value)
  }

  useEffect(() => {
    if (!ready || !inView || !autoplay) return
    let timer
    function schedule() {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(() => setWire(!wire), 3200)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [wire, ready, inView, autoplay])

  return (
    <header className="mira-hero ai-hero" id="top">
      <div className="mira-hero__aura" />
      <Navigation contact={contact} />
      <FadeIn immediate y={18} className="ai-headline">
        <h1 className="hero-heading" lang="en">Between Frames</h1>
      </FadeIn>
      <FadeIn immediate y={20} delay={.1} className="ai-theatre">
        <a href={section('stylized-render')} className="ai-print ai-print-left">
          <img src={renderPairs[0].after} alt="夜游画舫的烘焙暖光与深度描边" fetchPriority="high" />
          <span>风格化渲染 <ArrowUpRight size={16} /></span>
        </a>
        <a href={section('performance')} className="ai-print ai-print-right">
          <img src={art.stage} alt="暮色中的皮影戏楼" fetchPriority="high" />
          <span>Web 帧率优化 <ArrowUpRight size={16} /></span>
        </a>
        <Magnet strength={12} padding={50} className="ai-actor">
          <button ref={actor} type="button" aria-label="角色线框" aria-pressed={wire}
            className={autoplay && inView ? 'is-playing' : undefined} disabled={!ready} onClick={toggleWire}>
            <img src={art.keeper} alt="3D 守灯角色模型" fetchPriority="high" />
            <img className="ai-wire" src={art.wire} alt="" onLoad={() => setReady(true)} />
          </button>
        </Magnet>
      </FadeIn>
      <div className="ai-hero-foot">
        <div>
          <strong>计铭一 · 中国矿业大学（211）设计类在读</strong>
          <span>设计审美 × AI 驱动 TA · NPR / WebGL 2 / AIGC</span>
        </div>
        <span className="ai-actor-controls" role="group" aria-label="角色材质与网格">
          <button type="button" disabled={!ready} onClick={toggleWire}>
            {wire ? <Box size={17} /> : <Grid2X2 size={17} />} {wire ? '查看材质' : '查看线框'}
          </button>
          <button type="button" disabled={!ready} onClick={() => setAutoplay(value => !value)}
            aria-label={autoplay ? '暂停自动切换' : '自动切换材质与线框'}
            title={autoplay ? '暂停自动切换' : '自动切换材质与线框'}>
            {autoplay ? <Pause size={15}/> : <Play size={15}/>}
          </button>
        </span>
        <ContactButton label={<>AI × TA 方法论 <ArrowDown size={16} /></>} href={section('ai-ta')} />
      </div>
    </header>
  )
}

function AboutStrip({ contact }) {
  return (
    <section id="about" aria-label="个人介绍" className="ai-wrap ta-about">
      <div className="ta-about-id">
        <div className="ai-index">ABOUT <i /> 个人介绍</div>
        <h2>计铭一</h2>
        <div className="ta-edu-pill">
          <GraduationCap size={16} />
          <span>中国矿业大学（211）· 设计类本科在读</span>
        </div>
        <div className="ta-about-tags">
          <span>环境设计专业底盘</span>
          <span>AI 驱动 TA 工作流</span>
          <span>Godot 4.7 / WebGL 2</span>
          <span>6,660h+ 游戏经历</span>
        </div>
      </div>
      <div className="ta-about-bio">
        <p>
          我是<strong>计铭一</strong>，<strong>中国矿业大学（211）设计类本科在读</strong>。设计专业的空间尺度、光影层次与色彩秩序训练，让我擅长站在美术与玩家视角定义画面标准；在真实引擎落地里，我把 <strong>Codex / Claude Code / Python / AIGC</strong> 当作工程杠杆，将视觉想法转译为量化约束，独立完成风格化渲染、Web 性能优化、角色减面与自动化美术工具。
        </p>
        <p>
          本页展示的全部案例均来自真实可运行项目——并非“抽卡式”概念图，而是「<strong>设计定规 → AI 编码与写探针 → 同机位实机验收</strong>」的技术美术交付实录。
        </p>
        <div className="ta-about-links">
          <button type="button" className="ta-text" onClick={contact}>
            <Mail size={16} /> <span>联系与面试交流</span>
          </button>
          <a href={playlog} className="ta-text">
            <span>6,660 小时游戏经历</span> <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}

function Artwork() {
  const [step, setStep] = useState(0)
  const slides = [
    ['双端对照 · 16∶9 + 9∶19.5', 'PC 和移动端复用同一张 AI 插画。以长明灯为构图锚点，按视口宽高比居中裁切。对照两端实机截图，检查视觉焦点与加载 UI 的相对位置。'],
    ['提示词构图约束 · 安全区标尺', '提示词将主体限制在画面中央 65% 的区域，底部 22% 预留给 UI。竖屏实际可见范围更窄，我叠加视口参考线，检查灯火是否落在裁切框内。'],
    ['桌面实机 · 1280 × 720', '地图名、加载提示与进度条由 Godot 在运行时绘制。左下角使用低明度、低细节背景，控制动态文本与底图的明度对比。'],
    ['手机实机 · 390 × 844', '在 390 × 844 视口检查中心裁切。两侧远景超出可视区，长明灯与前景石阶仍位于中轴，底部进度条避开主体。'],
  ]
  const [title, body] = slides[step]
  return (
    <section className="ai-wrap ai-section" id="illustration">
      <Chapter num="08" title="加载插画的多端适配" tag="AI 插画与多端 UI 安全区适配" />
      <div className="ai-split">
        <figure className={'ai-canvas ta-art-stage' + (step === 0 ? ' is-dual' : step === 3 ? ' is-phone' : '')}>
          {step === 0 && (
            <div className="ta-dual-device">
              <div className="ta-desktop-frame">
                <span className="ta-device-tag">PC · 16∶9</span>
                <img src={art.wide} alt="横屏加载页实机" loading="lazy" />
              </div>
              <div className="ta-phone-float">
                <div className="ta-phone-shell">
                  <span className="ta-device-tag">Mobile · 9∶19.5</span>
                  <img src={art.portrait} alt="竖屏加载页实机" loading="lazy" />
                </div>
              </div>
            </div>
          )}
          {step === 1 && (
            <>
              <img src={art.lantern} alt="构图安全区标尺示意" loading="lazy" />
              <div className="ta-guides" aria-hidden="true">
                <span className="ta-guide-safe">主体安全区 65%</span>
                <span className="ta-guide-mobile">9∶19.5 竖屏视口</span>
                <span className="ta-guide-ui">底部动态 UI 留白 22%</span>
              </div>
            </>
          )}
          {step === 2 && (
            <img src={art.wide} alt="横屏加载页实机 1280x720" loading="lazy" />
          )}
          {step === 3 && (
            <div className="ta-phone-solo">
              <img className="ta-phone-bg" src={art.lantern} alt="" aria-hidden="true" loading="lazy" />
              <div className="ta-phone-shell ta-phone-shell--solo">
                <img src={art.portrait} alt="竖屏加载页实机 390x844" loading="lazy" />
              </div>
            </div>
          )}
        </figure>
        <div className="ai-copy">
          <Options options={['双端对照', '安全区', '桌面', '手机']} label="加载图适配" value={step} onChange={setStep} />
          <div aria-live="polite"><h3>{title}</h3><p>{body}</p></div>
          <details className="ai-prompt">
            <summary>查看生成提示词节选 <Plus size={17} /></summary>
            <blockquote lang="en">Keep the lantern, keeper and garden architecture within the middle 65% so they survive screen cropping. Reserve the bottom 22% as quiet dark ink-blue stone and mist, with particularly clean low-detail space at lower left for live loading UI.</blockquote>
          </details>
        </div>
      </div>
    </section>
  )
}

function Comparison({ pair, mode }) {
  const [pos, setPos] = useState(pair.initial ?? 50)
  const [on, setOn] = useState(true)
  const before = <img src={pair.before} alt={pair.title + ' · 关闭效果'} loading="lazy" draggable={false} />
  const after = <img src={pair.after} alt={pair.title + ' · 开启效果'} loading="lazy" draggable={false} />
  if (mode === 1) return (
    <div className="ai-side">
      <div>{before}<span>关闭</span></div><div>{after}<span>开启</span></div>
    </div>
  )
  if (mode === 2) return (
    <button className="ai-toggle" aria-pressed={on} onClick={() => setOn(!on)}>
      {on ? after : before}<span>{on ? '已开启 · 点击关闭' : '已关闭 · 点击开启'}</span>
    </button>
  )
  return (
    <div className="ai-compare" style={{ '--split': pos + '%' }}>
      {after}
      <div className="ai-cut">{before}</div>
      {pos > 14 && <span>关闭</span>}{pos < 86 && <span className="ai-after">开启</span>}
      <div className="ai-handle"><MoveHorizontal size={21} /></div>
      <input aria-label="拖动查看风格化渲染前后" type="range" min={0} max={100}
        value={pos} onChange={e => setPos(e.target.valueAsNumber)}
        aria-valuetext={'关闭 ' + pos + '%，开启 ' + (100 - pos) + '%'} />
    </div>
  )
}

function RenderLab() {
  const [scene, setScene] = useState(0)
  const [mode, setMode] = useState(0)
  const pair = renderPairs[scene]
  return (
    <section className="ai-wrap ai-section" id="stylized-render">
      <Chapter num="02" title="风格化渲染" tag="Godot 4.7 · 非真实感渲染（NPR）· AI 协同实现" />
      <p className="ta-intro">我基于设计专业的光影与色彩判断定出视觉规则——世界空间法线分阶着色、屏幕空间烘焙暖光、深度描边与空气透视——再拆解交由 AI 编写双后端 Shader 与固定机位抓帧脚本，以下六组实机对照均为验收后的落地结果。</p>
      <div className="ai-row">
        <Options options={renderPairs.map(item => item.title)} label="选择对比场景" value={scene} onChange={setScene} />
        <Options options={['拖动', '并排', '开关']} label="对比方式" value={mode} onChange={setMode} />
      </div>
      <Comparison key={pair.title} pair={pair} mode={mode} />
      <div className="ai-insight" aria-live="polite">
        <div><h3>{pair.heading}</h3><small>{pair.tech}</small></div>
        <p>{pair.text}</p>
      </div>
      <details className="ai-code ta-shader-code">
        <summary>{pair.shader.question} <Plus size={19}/></summary>
        <p>{pair.shader.note}</p>
        <code>{pair.shader.file}</code>
        <pre tabIndex={0}>{pair.shader.code}</pre>
      </details>
    </section>
  )
}

function Pipeline() {
  return (
    <section id="pipeline" className="mira-services ai-assets">
      <div className="ai-wrap">
        <div className="ai-index">05 <i /> glTF 2.0 · AI 辅助编写自动化减面与动作校验管线</div>
        <h2 className="mira-services__heading">角色网格与骨架优化</h2>
        <div className="ai-split">
          <ModelPreview />
          <div className="ai-numbers">
            <h3>单网格三角形数降低 92%</h3>
            <p>我制定 4 万面预算与 52 根骨骼单骨架规范，用 AI 辅助编写基于 meshoptimizer 的 Node.js 批处理脚本，自动合并四条动画片段并逐轨采样验证关节局部变换。</p>
            <table>
              <thead><tr><th>交互角色 GLB</th><th>原始</th><th>优化后</th></tr></thead>
              <tbody>
                {[['单个网格三角面', '500,000', '40,000'], ['顶点数', '355,074', '32,457'], ['文件体积', '84.62 MB', '8.06 MB'], ['骨架数量', '4 套', '1 套']].map(([name, a, b]) =>
                  <tr key={name}><th scope="row">{name}</th><td>{a}</td><td>{b}</td></tr>)}
              </tbody>
            </table>
            <p className="ai-note">表中体积为游戏 GLB。网页预览采用 Meshopt 压缩和 768 × 768 WebP 贴图，体积为 1.18 MB。预览补偿根骨骼的前后位移，跳跃片段缩小显示比例，保留原始动画轨道。</p>
            <details className="ta-audit">
              <summary>动画轨道采样与四元数误差校验 <Plus size={17}/></summary>
              <p>对每条动画轨道在起点、四分之一、半程、四分之三和终点取样。比较旋转前先统一四元数符号，避免把等价的旋转当成误差。游戏资产报告记录的最大分量差为 0.00000276。采样用于筛查偏移，动作之间的穿插仍需回放检查。</p>
              <code>interaction_character_report.json</code>
            </details>
          </div>
        </div>
      </div>
    </section>
  )
}

function Engineering() {
  const [pick, setPick] = useState(2)
  const [before, setBefore] = useState(false)
  const [code, setCode] = useState(0)
  const item = studies[pick]
  return (
    <section id="ai-coding" className="ai-wrap ai-section">
      <Chapter num="07" title="技术美术工具链" tag="AI 辅助开发 · Codex / Claude Code" />
      <p className="ta-intro">作为设计类在读生，我不盲目让 AI “一把梭”，而是先定义材质参数范围、渲染预算与视觉验收标准，再用 Codex 和 Claude Code 编写 Shader、资产批处理脚本与回归测试，最后用固定机位 A/B 对照和实机回放验收。</p>
      <div className="ai-split ai-work">
        <div>
          <Options options={studies.map(s => s.title)} label="技术案例" value={pick}
            onChange={idx => { setPick(idx); setBefore(false) }} />
          <div aria-live="polite"><h3>{item.heading || item.title}</h3><p>{item.body}</p>{item.result && <p className="ai-result">{item.result}</p>}<code>{item.source}</code></div>
        </div>
        <figure>
          <img loading="lazy" src={before ? item.before : item.image} alt={item.alt} />
          {item.before && <button className="ai-switch" onClick={() => setBefore(!before)}>{before ? '查看调整后' : '查看调整前'}</button>}
        </figure>
      </div>
      <details className="ai-code">
        <summary>工程代码节选 <Plus size={22} /></summary>
        <Options options={snippets.map(s => s.title)} label="工程代码" value={code} onChange={setCode} />
        <p>{snippets[code].text}</p>
        <code>{snippets[code].file}</code>
        <pre tabIndex={0}>{snippets[code].code}</pre>
      </details>
    </section>
  )
}

function Viewer({ items, start, close }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(start)
  const move = delta => setIndex(i => (i + delta + items.length) % items.length)
  const item = items[index]
  useEffect(() => {
    const el = dialog.current
    const old = document.body.style.overflow
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog className="ai-viewer" ref={dialog} aria-label={item.title} onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close() }}
      onKeyDown={e => {
        if (items.length < 2) return
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}>
      <div>
        <div className="ai-row">
          <strong>{item.title}</strong>
          <span>{index + 1} / {items.length}</span>
          <button onClick={close} aria-label="关闭大图"><X /></button>
        </div>
        <figure>
          <img src={item.src} alt={item.title} />
          {items.length > 1 && <>
            <button onClick={() => move(-1)} aria-label="上一张"><ChevronLeft /></button>
            <button onClick={() => move(1)} aria-label="下一张"><ChevronRight /></button>
          </>}
        </figure>
        <p aria-live="polite">{item.caption}</p>
      </div>
    </dialog>
  )
}

function Gallery() {
  const [filter, setFilter] = useState(0)
  const [open, setOpen] = useState(null)
  const cats = ['全部', '建筑街景', '景观与地图']
  const items = filter === 0 ? gallery : gallery.filter(item => item.cat === cats[filter])
  return (
    <section id="gallery" className="ai-wrap ai-section">
      <Chapter num="09" title="实机场景与光照" tag="Godot 4.7 · 环境设计与实机审美" />
      <Options label="筛选画廊" value={filter} options={cats} onChange={setFilter} />
      <div className="ai-gallery">
        {items.map((item, i) => (
          <button key={item.title} onClick={() => setOpen(i)} aria-label={'放大查看' + item.title}>
            <img src={item.src} alt={item.title} loading="lazy" />
            <span>{item.title}<Expand size={16} /></span>
          </button>
        ))}
      </div>
      {open !== null && <Viewer items={items} start={open} close={() => setOpen(null)} />}
    </section>
  )
}

function MoreWork({ contact }) {
  return (
    <section className="ai-wrap" id="cases">
      <div className="ai-index">10 <i /> 相关作品</div>
      <div className="ai-more">
        {moreWork.map(item => (
          <a key={item.name} href={item.href} target={item.href.startsWith('https:') ? '_blank' : undefined} rel="noreferrer">
            <img src={item.image} alt="" loading="lazy" />
            <div><h3>{item.name}</h3><small>{item.text}</small></div>
            <ArrowUpRight />
          </a>
        ))}
      </div>
      <footer id="contact" className="mira-footer">
        <div className="mira-footer__cta">
          <h2 className="hero-heading mira-footer__heading">一起创造下一个世界</h2>
          <div className="mira-footer__actions">
            <ContactButton onClick={contact} />
            <LiveProjectButton label="作品集首页" href={home} />
            <LiveProjectButton label="游戏经历" href={playlog} />
          </div>
        </div>
        <div className="mira-footer__bar">
          <span>© 2026 计铭一 · 中国矿业大学（211）设计类在读 · Between Frames</span><a href={section('top')}>回到顶部 ↑</a>
        </div>
      </footer>
    </section>
  )
}

export default function AigcPortfolioApp() {
  const [contact, setContact] = useState(false)
  useEffect(() => {
    const id = location.hash.slice(1)
    if (id && !id.startsWith('/')) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <div className="mira-shell ai-page">
      <ScrollProgressBar />
      <Hero contact={() => setContact(true)} />
      <main>
        <Highlights />
        <AboutStrip contact={() => setContact(true)} />
        <AiTaWorkflow />
        <RenderLab />
        <Performance />
        <WaterLab />
        <Pipeline />
        <div className="mira-projects ai-last">
          <IconLab />
          <Engineering />
          <Artwork />
          <Gallery />
          <MoreWork contact={() => setContact(true)} />
        </div>
      </main>
      <ContactModal open={contact} onClose={() => setContact(false)} />
    </div>
  )
}
