import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowLeft, ArrowUpRight, Box, ChevronLeft, ChevronRight,
  Expand, Grid2X2, MoveHorizontal, Plus, X,
} from 'lucide-react'
import {
  art, gallery, home, moreWork, playlog, renderPairs, section, snippets, studies,
} from './aigcData.js'
import ContactModal from './components/mira/ContactModal.jsx'
import { ContactButton, FadeIn, LiveProjectButton, Magnet, ScrollProgressBar } from './components/mira/Primitives.jsx'

const chapters = [
  ['illustration', 'AI 插画'], ['stylized-render', '渲染对比'],
  ['pipeline', '资产优化'], ['ai-coding', 'AI 编程'], ['gallery', '实机画廊'],
]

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
        {chapters.map(([id, name]) => <a key={id} href={section(id)}>{name}</a>)}
      </nav>
      <AnimatePresence>
        {active && (
          <motion.nav className="mira-float-nav ai-dock" aria-label="快捷导航"
            initial={{ opacity: 0, y: -20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20 }} transition={{ duration: .22 }}>
            <a href={home} aria-label="计铭一主页"><ArrowLeft size={16} /></a>
            {chapters.map(([id, name]) => (
              <a href={section(id)} key={id} className={active === id ? 'is-active' : ''}
                aria-current={active === id ? 'location' : undefined}>{name}</a>
            ))}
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
  return (
    <header className="mira-hero ai-hero" id="top">
      <div className="mira-hero__aura" />
      <Navigation contact={contact} />
      <FadeIn immediate y={18} className="ai-headline">
        <h1 className="hero-heading">AIGC <span>×</span> 技术美术</h1>
      </FadeIn>
      <FadeIn immediate y={20} delay={.1} className="ai-theatre">
        <a href={section('illustration')} className="ai-print ai-print-left">
          <img src={art.lantern} alt="石桥上的长明灯与云中古园" fetchPriority="high" />
          <span>AI 插画 <ArrowUpRight size={16} /></span>
        </a>
        <a href={section('stylized-render')} className="ai-print ai-print-right">
          <img src={art.stage} alt="暮色中的皮影戏楼" fetchPriority="high" />
          <span>引擎实机 <ArrowUpRight size={16} /></span>
        </a>
        <Magnet strength={12} padding={50} className="ai-actor">
          <motion.button type="button" aria-label="角色线框" aria-pressed={wire}
            onClick={() => setWire(value => !value)}
            animate={reduced ? {} : { y: [0, -9, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}>
            <img src={art.keeper} alt="3D 守灯角色模型" fetchPriority="high" />
            <img className="ai-wire" src={art.wire} alt="" />
          </motion.button>
        </Magnet>
      </FadeIn>
      <div className="ai-hero-foot">
        <div><strong>计铭一 · AIGC 与技术美术</strong><span>AI 辅助开发 / Godot 4.7</span></div>
        <button className="ai-switch" aria-pressed={wire} onClick={() => setWire(!wire)}>
          {wire ? <Box size={17} /> : <Grid2X2 size={17} />} {wire ? '查看材质' : '查看线框'}
        </button>
        <ContactButton label={<>制作过程 <ArrowDown size={16} /></>} href={section('illustration')} />
      </div>
    </header>
  )
}

function Chapter({ num, title, tag }) {
  return (
    <FadeIn className="ai-chapter" y={18}>
      <div className="ai-index">{num} <i /> {tag}</div>
      <h2 className="hero-heading">{title}</h2>
    </FadeIn>
  )
}

function Options({ options, value, onChange, label }) {
  return (
    <div className="ai-options" role="group" aria-label={label}>
      {options.map((name, i) => (
        <button type="button" key={name} aria-pressed={value === i} onClick={() => onChange(i)}>{name}</button>
      ))}
    </div>
  )
}

function Artwork() {
  const [step, setStep] = useState(0)
  const slides = [
    [art.lantern, '长明灯加载插画原图', '原图 · 16∶9', '玩家每晚都要守住一盏灯。我在生成提示词里指定石桥、暖色灯火和靛蓝夜雾，再按横竖屏裁切效果选图，把地图名和进度条留到引擎里绘制。'],
    [art.lantern, '构图辅助线示意', '提示词中的构图要求', '把灯、守园人和主要建筑安排在中间 65% 的区域内。底部 22% 尽量留暗，给进度条和地图名留出空间。'],
    [art.wide, '横屏加载页实机', '横屏 · 1280 × 720', '地图名和进度条在 Godot 中动态绘制。左下角保留暗色，白字在明亮的云雾前也能读清。'],
    [art.portrait, '竖屏加载页实机', '竖屏 · 390 × 844', '竖屏裁掉了远处的建筑和纸傀，长明灯依然留在画面里。用手机尺寸检查时，我也会看进度条有没有盖住主体。'],
  ]
  const [src, alt, title, body] = slides[step]
  return (
    <section className="ai-wrap ai-section" id="illustration">
      <Chapter num="01" title="一盏灯，两种画幅" tag="AI 插画与界面适配" />
      <div className="ai-split">
        <figure className={'ai-canvas' + (step === 3 ? ' is-tall' : '')}>
          <img src={src} alt={alt} loading="lazy" />
          {step === 1 && <div className="ai-guides" aria-hidden="true"><span>主体区域 65%</span><span>界面预留 22%</span></div>}
        </figure>
        <div className="ai-copy">
          <Options options={['原图', '构图', '横屏', '竖屏']} label="加载图适配" value={step} onChange={setStep} />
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
      <Chapter num="02" title="光影前后" tag="Godot 4.7 · 同机位实机对比" />
      <div className="ai-row">
        <Options options={renderPairs.map(item => item.title)} label="选择对比场景" value={scene} onChange={setScene} />
        <Options options={['拖动', '并排', '开关']} label="对比方式" value={mode} onChange={setMode} />
      </div>
      <Comparison key={pair.title} pair={pair} mode={mode} />
      <div className="ai-insight" aria-live="polite">
        <div><h3>{pair.heading}</h3><small>{pair.tech}</small></div>
        <p>{pair.text}</p>
      </div>
    </section>
  )
}

function Pipeline() {
  const [view, setView] = useState(1)
  const labels = ['原始网格', '减面网格', '贴图预览']
  return (
    <section id="pipeline" className="mira-services ai-assets">
      <div className="ai-wrap">
        <div className="ai-index">03 <i /> 角色资产优化</div>
        <h2 className="mira-services__heading">从 50 万面到 4 万面</h2>
        <div className="ai-split">
          <figure className="ai-face">
            <img src={[art.source, art.reduced, art.textured][view]} alt={'交互角色 · ' + labels[view]} loading="lazy" />
            <figcaption>同机位模型预览</figcaption>
            <Options options={labels} value={view} onChange={setView} label="角色网格预览" />
          </figure>
          <div className="ai-numbers">
            <h3>减掉 92% 的三角面，保留四组动作</h3>
            <p>交互角色原文件里有四套骨架。我用 Meshoptimizer 简化网格，将四组动作合到一套 52 根骨骼的骨架上，再逐段采样，检查关节是否发生偏移。</p>
            <table>
              <thead><tr><th>交互角色 GLB</th><th>原始</th><th>优化后</th></tr></thead>
              <tbody>
                {[['单个网格三角面', '500,000', '40,000'], ['顶点数', '355,074', '32,457'], ['文件体积', '84.62 MB', '8.06 MB'], ['骨架数量', '4 套', '1 套']].map(([name, a, b]) =>
                  <tr key={name}><th scope="row">{name}</th><td>{a}</td><td>{b}</td></tr>)}
              </tbody>
            </table>
            <p className="ai-note">数据来自交互角色优化报告。原始面数按单个角色网格统计，体积按整个 GLB 文件统计。</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Engineering() {
  const [pick, setPick] = useState(0)
  const [before, setBefore] = useState(false)
  const [code, setCode] = useState(0)
  const item = studies[pick]
  return (
    <section id="ai-coding" className="ai-wrap ai-section">
      <Chapter num="04" title="AI 协作开发" tag="Codex · Claude Code" />
      <p className="ai-lead">我先定义画面要传达什么、哪些条件不能变，再和 AI 一起把需求写成 Shader、批处理脚本和测试。最后回到游戏，用同机位截图和实际操作验收。</p>
      <div className="ai-split ai-work">
        <div>
          <Options options={studies.map(s => s.title)} label="技术案例" value={pick}
            onChange={idx => { setPick(idx); setBefore(false) }} />
          <div aria-live="polite"><h3>{item.title}</h3><p>{item.body}</p>{item.result && <p className="ai-result">{item.result}</p>}<code>{item.source}</code></div>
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
  const cats = ['全部', '场景', '法术与战斗', '海报']
  const items = filter === 0 ? gallery : gallery.filter(item => cats[filter].includes(item.cat))
  return (
    <section id="gallery" className="ai-wrap ai-section">
      <Chapter num="05" title="实机拾影" tag="场景、法术与视觉海报" />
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
      <div className="ai-index">06 <i /> 相关作品</div>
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
          <span>© 2026 计铭一 · AIGC 与技术美术</span><a href={section('top')}>回到顶部 ↑</a>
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
        <Artwork />
        <RenderLab />
        <Pipeline />
        <div className="mira-projects ai-last">
          <Engineering />
          <Gallery />
          <MoreWork contact={() => setContact(true)} />
        </div>
      </main>
      <ContactModal open={contact} onClose={() => setContact(false)} />
    </div>
  )
}
