import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowLeft, ArrowUpRight, Box, ChevronLeft, ChevronRight,
  Expand, GraduationCap, Grid2X2, MoveHorizontal, Pause, Play, Plus, X,
} from 'lucide-react'
import {
  art, documentary, gallery, home, moreWork, playlog, renderPairs, section, snippets, studies, stylizedLab, uiPairs,
} from './aigcData.js'
import ContactModal from './components/mira/ContactModal.jsx'
import { FadeIn, Magnet, ScrollProgressBar } from './components/mira/Primitives.jsx'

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
  ['ai-coding', '工具开发'], ['ui-compare', 'UI 对比'], ['gallery', '实机画廊'],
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
  const heroRef = useRef(null)
  const actor = useRef(null)
  const inView = useInView(actor)
  const [autoplay, setAutoplay] = useState(!reduced)
  const [ready, setReady] = useState(false)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const headlineY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, -54])
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.78], reduced ? [1, 1] : [1, 0.25])
  const leftX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, -48])
  const rightX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 48])
  const actorY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 32])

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
    <header ref={heroRef} className="mira-hero ai-hero" id="top">
      <div className="mira-hero__aura" />
      <Navigation contact={contact} />
      <motion.div className="ai-headline" style={{ y: headlineY, opacity: headlineOpacity }}>
        <FadeIn immediate y={22} duration={0.8}>
          <h1 className="hero-heading">一帧之间</h1>
        </FadeIn>
      </motion.div>
      <div className="ai-theatre">
        <motion.a
          href={section('stylized-render')}
          className="ai-print ai-print-left"
          style={{ x: leftX }}
          initial={reduced ? false : { opacity: 0, x: -36, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={renderPairs[0].after} alt="重檐主殿的风格化着色与暮色暖光" fetchPriority="high" />
          <span>风格化渲染 <ArrowUpRight size={16} /></span>
        </motion.a>
        <motion.a
          href={section('performance')}
          className="ai-print ai-print-right"
          style={{ x: rightX }}
          initial={reduced ? false : { opacity: 0, x: 36, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={art.stage} alt="暮色中的皮影戏楼" fetchPriority="high" />
          <span>性能与 Web 移植 <ArrowUpRight size={16} /></span>
        </motion.a>
        <motion.div
          className="ai-actor"
          style={{ y: actorY }}
          initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <Magnet strength={12} padding={50} className="ai-actor-magnet">
            <button ref={actor} type="button" aria-label="角色线框" aria-pressed={wire}
              className={autoplay && inView ? 'is-playing' : undefined} disabled={!ready} onClick={toggleWire}>
              <img src={art.keeper} alt="3D 守灯角色模型" fetchPriority="high" />
              <img className="ai-wire" src={art.wire} alt="" onLoad={() => setReady(true)} />
              <span className="ai-scanline" aria-hidden="true" />
            </button>
          </Magnet>
        </motion.div>
      </div>
      <FadeIn immediate y={16} delay={0.28} className="ai-hero-foot">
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
      </FadeIn>
    </header>
  )
}

function AboutStrip() {
  return (
    <section id="about" aria-label="个人简介" className="ai-wrap ta-about">
      <FadeIn className="ta-about-id" y={20} duration={0.65}>
        <div className="ai-index">ABOUT <i /> 个人简介</div>
        <h2>计铭一</h2>
        <div className="ta-about-school">
          <GraduationCap size={21} aria-hidden="true" />
          <div>中国矿业大学（211）<span>环境设计 · 本科在读</span></div>
        </div>
        <a href={playlog}>6,660 小时游戏经历 <ArrowUpRight size={16} aria-hidden="true" /></a>
      </FadeIn>
      <FadeIn className="ta-about-bio" y={24} delay={0.12} duration={0.68}>
        <h3>风格化渲染与 Web 性能优化</h3>
        <p>环境设计让我习惯从玩家的视角看空间。在《游园拾影》里，我先用原型验证构图和光影，再借助 AI 排查渲染问题，用同机位截图和帧时间数据复核每次调整。</p>
        <dl className="ta-about-tools">
          <div><dt>开发环境</dt><dd><span>Godot 4.7</span><span>WebGL 2</span><span>Python</span></dd></div>
          <div><dt>AI 协作</dt><dd><span>Codex</span><span>Claude Code</span><span>Antigravity</span></dd></div>
        </dl>
      </FadeIn>
    </section>
  )
}

function DocumentaryStrip() {
  const [playing, setPlaying] = useState(false)
  return (
    <section id="documentary" aria-label="项目创作纪实" className="ai-wrap ta-doc">
      <FadeIn className="ta-doc-stage" y={20} duration={0.65}>
        {playing ? (
          <iframe
            src={documentary.embed}
            title={documentary.title + ' · Bilibili'}
            allowFullScreen
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
          />
        ) : (
          <button
            type="button"
            className="ta-doc-poster"
            onClick={() => setPlaying(true)}
            aria-label={'站内播放' + documentary.title}
          >
            <img src={documentary.poster} alt={documentary.title + '视频封面'} loading="lazy" />
            <span className="ta-doc-badge">Bilibili · {documentary.bvid}</span>
            <span className="ta-doc-play">
              <Play size={18} fill="currentColor" aria-hidden="true" />
              <span>播放创作纪实</span>
            </span>
          </button>
        )}
      </FadeIn>
      <FadeIn className="ta-doc-copy" y={24} delay={0.1} duration={0.68}>
        <div className="ai-index">FILM <i /> 创作纪实</div>
        <h2>{documentary.title}</h2>
        <p>记录《游园拾影》从最初的可玩原型、美术与光影推演，到风格化渲染、UI 重构与 Web 端移植的完整制作过程。</p>
        <p>下方各章节按实机对照、性能数据与工具脚本拆开展示其中具体的技术细节。</p>
        <div className="ta-doc-actions">
          <button type="button" className="ta-doc-btn" onClick={() => setPlaying(v => !v)}>
            {playing ? <><X size={15} aria-hidden="true" /> 收起播放器</> : <><Play size={15} fill="currentColor" aria-hidden="true" /> 站内播放</>}
          </button>
          <a className="ta-link" href={documentary.href} target="_blank" rel="noreferrer">
            前往 Bilibili 观看 <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </FadeIn>
    </section>
  )
}

function UiShowcase() {
  const [pick, setPick] = useState(0)
  const [mode, setMode] = useState(0)
  const pair = uiPairs[pick]
  return (
    <section className="ai-wrap ai-section" id="ui-compare">
      <Chapter num="08" title="UI 风格迭代对照" tag="深色硬边 → 青瓷描边" />
      <div className="ai-row">
        <Options options={uiPairs.map(item => item.title)} label="选择对比界面" value={pick} onChange={setPick} />
        <Options options={['新版', '旧版', '拖动', '并排']} label="对比方式" value={mode} onChange={setMode} />
      </div>
      {mode < 2 ? (
        <button type="button" className="ai-toggle" onClick={() => setMode(1 - mode)}
          aria-label={mode === 0 ? '切换到旧版 UI' : '切换到新版 UI'}>
          <img src={mode === 0 ? pair.after : pair.before} alt={pair.title + (mode === 0 ? ' · 新版' : ' · 旧版')} loading="lazy" />
        </button>
      ) : (
        <Comparison key={pair.title} pair={pair} mode={mode - 2} labels={['旧版', '新版']} ariaLabel="拖动对比新旧版 UI" />
      )}
      <div className="ai-insight" aria-live="polite">
        <div><h3>{pair.heading}</h3><small>{pair.tech}</small></div>
        <p>{pair.text}</p>
      </div>
    </section>
  )
}

function Comparison({ pair, mode, labels = ['关闭', '开启'], ariaLabel = '拖动查看风格化渲染前后' }) {
  const [pos, setPos] = useState(pair.initial ?? 50)
  const [on, setOn] = useState(true)
  const [beforeLabel, afterLabel] = labels
  const before = <img src={pair.before} alt={pair.title + ' · ' + beforeLabel} loading="lazy" draggable={false} />
  const after = <img src={pair.after} alt={pair.title + ' · ' + afterLabel} loading="lazy" draggable={false} />
  if (mode === 1) return (
    <div className="ai-side">
      <div>{before}<span>{beforeLabel}</span></div><div>{after}<span>{afterLabel}</span></div>
    </div>
  )
  if (mode === 2) return (
    <button className="ai-toggle" aria-pressed={on} onClick={() => setOn(!on)}>
      {on ? after : before}<span>{on ? afterLabel + ' · 点击切回' + beforeLabel : beforeLabel + ' · 点击查看' + afterLabel}</span>
    </button>
  )
  return (
    <div className="ai-compare" style={{ '--split': pos + '%' }}>
      {after}
      <div className="ai-cut">{before}</div>
      {pos > 14 && <span>{beforeLabel}</span>}{pos < 86 && <span className="ai-after">{afterLabel}</span>}
      <div className="ai-handle"><MoveHorizontal size={21} /></div>
      <input aria-label={ariaLabel} type="range" min={0} max={100}
        value={pos} onChange={e => setPos(e.target.valueAsNumber)}
        aria-valuetext={beforeLabel + ' ' + pos + '%，' + afterLabel + ' ' + (100 - pos) + '%'} />
    </div>
  )
}

function RenderLab() {
  const [scene, setScene] = useState(0)
  const [mode, setMode] = useState(0)
  const pair = renderPairs[scene]
  return (
    <section className="ai-wrap ai-section" id="stylized-render">
      <Chapter num="02" title="风格化渲染" tag="Godot 4.7 · 非真实感渲染（NPR）" />
      <p className="ta-intro">我先用主殿验证三阶着色，再借助 AI 优化着色器和对照抓帧脚本。材质阶段按世界空间法线与光照强度分阶着色，屏幕空间叠加烘焙暖光、深度描边与空气透视。以下 5 组同机位截图展示开启风格化渲染前后的实机效果。</p>
      <div className="ai-row">
        <Options options={renderPairs.map(item => item.title)} label="选择对比场景" value={scene} onChange={setScene} />
        <Options options={['拖动', '并排', '开关']} label="对比方式" value={mode} onChange={setMode} />
      </div>
      <Comparison key={pair.title} pair={pair} mode={mode} />
      <AnimatePresence mode="wait">
        <motion.div
          key={pair.title}
          className="ai-insight"
          aria-live="polite"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <div><h3>{pair.heading}</h3><small>{pair.tech}</small></div>
          <p>{pair.text}</p>
        </motion.div>
      </AnimatePresence>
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
        <div className="ai-index">05 <i /> glTF 2.0 · 蒙皮网格与骨骼动画</div>
        <h2 className="mira-services__heading">角色网格与骨架优化</h2>
        <div className="ai-split">
          <ModelPreview />
          <div className="ai-numbers">
            <h3>单网格三角形数降低 92%</h3>
            <p>按 4 万面预算与 52 根骨骼的单骨架规范，借助 AI 编写基于 meshoptimizer 的批处理脚本完成减面与动画重映射，并逐轨采样核对关节局部变换。</p>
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
      <p className="ta-intro">先确定美术需要调整的参数、渲染预算和检查标准，再借助 Codex 与 Claude Code 编写着色器、批处理脚本和测试，最后通过固定机位对照与实机回放确认结果。</p>
      <div className="ai-split ai-work">
        <div>
          <Options options={studies.map(s => s.title)} label="技术案例" value={pick}
            onChange={idx => { setPick(idx); setBefore(false) }} />
          <AnimatePresence mode="wait">
            <motion.div
              key={item.title}
              aria-live="polite"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3>{item.heading || item.title}</h3>
              <p>{item.body}</p>
              {item.result && <p className="ai-result">{item.result}</p>}
              <code>{item.source}</code>
            </motion.div>
          </AnimatePresence>
        </div>
        <figure>
          <AnimatePresence mode="wait">
            <motion.img
              key={(before ? 'b-' : 'a-') + item.title}
              loading="lazy"
              src={before ? item.before : item.image}
              alt={item.alt}
              initial={{ opacity: 0.25, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            />
          </AnimatePresence>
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
      <motion.div className="ai-gallery" layout>
        <AnimatePresence mode="popLayout">
          {items.map((item, i) => (
            <motion.button
              layout
              key={item.title}
              onClick={() => setOpen(i)}
              aria-label={'放大查看' + item.title}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.36, delay: Math.min(i * 0.04, 0.28), ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
            >
              <img src={item.src} alt={item.title} loading="lazy" />
              <span>{item.title}<Expand size={16} /></span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      {open !== null && <Viewer items={items} start={open} close={() => setOpen(null)} />}
    </section>
  )
}

function MoreWork({ contact }) {
  return (
    <section className="ai-wrap" id="cases">
      <div className="ai-index">10 <i /> 过往其他作品</div>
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
        <div className="mira-footer__thanks">
          <p className="mira-footer__thanks-title">感谢您的宝贵时间</p>
          <p className="mira-footer__thanks-sub">
            如需进一步了解项目细节或交流，欢迎邮件联系{' '}
            <button type="button" className="mira-footer__thanks-link" onClick={contact}>
              3267732998@qq.com
            </button>
          </p>
        </div>
        <div className="mira-footer__bar">
          <span>© 2026 计铭一 · 中国矿业大学（211）设计类在读 · 一帧之间</span>
          <div className="ta-footer-links">
            <a href={stylizedLab} className="ta-lab-entry">独立渲染实验室 ↗</a>
            <a href={section('top')}>回到顶部 ↑</a>
          </div>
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
        <AboutStrip />
        <DocumentaryStrip />
        <AiTaWorkflow />
        <RenderLab />
        <Performance />
        <WaterLab />
        <Pipeline />
        <div className="mira-projects ai-last">
          <IconLab />
          <Engineering />
          <UiShowcase />
          <Gallery />
          <MoreWork contact={() => setContact(true)} />
        </div>
      </main>
      <ContactModal open={contact} onClose={() => setContact(false)} />
    </div>
  )
}
