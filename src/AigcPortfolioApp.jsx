import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Cpu,
  Expand,
  Images,
  Layers,
  Mail,
  MoveHorizontal,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react'
import {
  aiCodeTabs,
  aigcProfile,
  beforeAfterPairs,
  flagshipAiGames,
  leyuanGalleryCategories,
  leyuanGalleryItems,
  leyuanHardStats,
  leyuanHeroScenes,
  pipelineStages,
  supportingProofs,
} from './aigcData.js'
import { ContactButton, FadeIn, LiveProjectButton, ScrollProgressBar } from './components/mira/Primitives.jsx'

/* ==========================================================================
   FLOATING SCROLL-AWARE NAV
   ========================================================================== */
function AigcFloatingNav({ onOpenContact }) {
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('compare')

  useEffect(() => {
    const sections = ['compare', 'gallery', 'pipeline', 'ai-coding', 'cases']
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.55)
      const marker = window.scrollY + window.innerHeight * 0.35
      for (const id of sections) {
        const el = document.getElementById(id)
        if (!el) continue
        const top = el.getBoundingClientRect().top + window.scrollY
        if (top <= marker) setActive(id)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          className="mira-float-nav"
          aria-label="快捷导航"
          initial={{ opacity: 0, y: -24, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -24, x: '-50%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <a href="#top" className="mira-float-nav__brand">
            计铭一 · AIGC
          </a>
          <a href="#compare" className={active === 'compare' ? 'is-active' : ''}>
            审美对比
          </a>
          <a href="#gallery" className={active === 'gallery' ? 'is-active' : ''}>
            实机画廊
          </a>
          <a href="#pipeline" className={active === 'pipeline' ? 'is-active' : ''}>
            引擎管线
          </a>
          <a href="#ai-coding" className={active === 'ai-coding' ? 'is-active' : ''}>
            AI 编程
          </a>
          <a href="#cases" className={active === 'cases' ? 'is-active' : ''}>
            案例
          </a>
          <button type="button" className="mira-float-nav__cta" onClick={onOpenContact}>
            联系我
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

/* ==========================================================================
   1. HERO: FLAGSHIP 《代号：乐园》 REAL ENGINE SHOWCASE + HARD STATS
   ========================================================================== */
function AigcHero({ onOpenContact }) {
  const [sceneIdx, setSceneIdx] = useState(0)
  const activeScene = leyuanHeroScenes[sceneIdx]

  return (
    <section id="top" className="aigc-hero">
      <div className="aigc-hero__aura" aria-hidden="true" />

      <FadeIn immediate delay={0} y={-18} className="mira-nav-wrap">
        <nav className="mira-nav aigc-nav" aria-label="主导航">
          <a href="#compare">前后对比</a>
          <a href="#gallery">实机画廊</a>
          <a href="#pipeline">美术与引擎管线</a>
          <a href="#ai-coding">AI 编程</a>
          <a href="./index.html" className="aigc-nav__alt">
            系统策划站 ↗
          </a>
        </nav>
      </FadeIn>

      <div className="aigc-container aigc-hero__body">
        <FadeIn immediate delay={0.08} y={24} className="aigc-hero__header">
          <div className="aigc-kicker">
            <Cpu size={14} />
            <span>AIGC × AI 游戏制作作品集 · 以《代号：乐园》为核心实战案例</span>
          </div>
          <h1 className="hero-heading aigc-hero__h1">计铭一 · AIGC 与 AI 游戏落地</h1>
          <p className="aigc-hero__lead">
            懂美术进引擎全链路（原画 → 模型减面 / 材质 / 骨骼 → 灯光 / 地编 / 碰撞体），能够驾驭 Codex、Claude Code 与 AIGC 工具链从 0 到 1 做出高审美、可运行、可回归验证的完整游戏。
          </p>
        </FadeIn>

        {/* Interactive 4-Scene Real Godot 4.7 Flagship Showcase */}
        <FadeIn immediate delay={0.18} y={28} className="aigc-stage">
          <div className="aigc-stage__viewport">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeScene.id}
                src={activeScene.src}
                alt={activeScene.caption}
                className="aigc-stage__img"
                initial={{ opacity: 0.25, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </AnimatePresence>
            <div className="aigc-stage__vignette" aria-hidden="true" />

            <div className="aigc-stage__top-bar">
              <span className="aigc-chip">
                <Sparkles size={13} />
                <span>旗舰实机案例 · 《代号：乐园》GODOT 4.7</span>
              </span>
              <span className="aigc-chip aigc-chip--subtle">{activeScene.tag}</span>
            </div>

            <div className="aigc-stage__bottom">
              <p className="aigc-stage__caption">{activeScene.caption}</p>
              <div className="aigc-stage__thumbs" role="tablist" aria-label="切换《代号：乐园》实机场景">
                {leyuanHeroScenes.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === sceneIdx}
                    className={`aigc-thumb ${idx === sceneIdx ? 'is-active' : ''}`}
                    onClick={() => setSceneIdx(idx)}
                  >
                    <img src={scene.src} alt={scene.label} />
                    <span>{scene.label.split(' · ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="aigc-hero__metrics">
            {leyuanHardStats.map(item => (
              <div key={item.label} className="aigc-metric-card">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
                <small>{item.sub}</small>
              </div>
            ))}
          </div>

          <div className="aigc-hero__actions">
            <ContactButton label="联系我" onClick={onOpenContact} />
            <LiveProjectButton label="拖动查看实机前后对比 ↓" href="#compare" />
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

/* ==========================================================================
   2. INTERACTIVE DRAGGABLE BEFORE / AFTER COMPARISON SLIDER
   ========================================================================== */
function BeforeAfterSlider({ pair }) {
  const [pos, setPos] = useState(pair.initialPos ?? 50)
  const containerRef = useRef(null)
  const draggingRef = useRef(false)

  const updateFromClientX = useCallback(clientX => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setPos(Math.max(4, Math.min(96, pct)))
  }, [])

  useEffect(() => {
    setPos(pair.initialPos ?? 50)
  }, [pair.id, pair.initialPos])

  const onPointerDown = e => {
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
  }

  const onPointerMove = e => {
    if (!draggingRef.current) return
    updateFromClientX(e.clientX)
  }

  const onPointerUp = () => {
    draggingRef.current = false
  }

  const onKeyDown = e => {
    if (e.key === 'ArrowLeft') setPos(p => Math.max(4, p - 5))
    if (e.key === 'ArrowRight') setPos(p => Math.min(96, p + 5))
  }

  return (
    <div
      ref={containerRef}
      className="aigc-compare__stage"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* After (Full Base Layer) */}
      <img
        src={pair.afterSrc}
        alt={pair.afterLabel}
        className="aigc-compare__img"
        draggable={false}
      />

      {/* Before (Clipped Left Layer) */}
      <div
        className="aigc-compare__before-wrap"
        style={{ clipPath: `inset(0 ${(100 - pos).toFixed(2)}% 0 0)` }}
      >
        <img
          src={pair.beforeSrc}
          alt={pair.beforeLabel}
          className="aigc-compare__img"
          draggable={false}
        />
      </div>

      {/* Labels */}
      <span className="aigc-compare__label aigc-compare__label--before">{pair.beforeLabel}</span>
      <span className="aigc-compare__label aigc-compare__label--after">{pair.afterLabel}</span>

      {/* Divider Line & Draggable Handle */}
      <div
        className="aigc-compare__divider"
        style={{ left: `${pos}%` }}
        role="slider"
        tabIndex={0}
        aria-label="左右拖动对比前后迭代效果"
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(pos)}
        onKeyDown={onKeyDown}
      >
        <span className="aigc-compare__handle">
          <MoveHorizontal size={18} />
        </span>
      </div>
    </div>
  )
}

function CompareSection() {
  const [activeIdx, setActiveIdx] = useState(0)
  const pair = beforeAfterPairs[activeIdx]

  return (
    <section id="compare" className="aigc-section aigc-compare">
      <div className="aigc-container">
        <FadeIn delay={0} y={30} className="aigc-section__head">
          <span className="aigc-eyebrow">
            <SlidersHorizontal size={14} />
            <span>审美把控 × 资产与地编迭代实证</span>
          </span>
          <h2 className="hero-heading aigc-section__title">《代号：乐园》前后演进实验室</h2>
          <p className="aigc-section__desc">
            所有对比均为工程同机位真实留档——左右拖动滑块，直观查看实时昼夜全园光影、GLSL 武器描边着色器、远距 LOD 减面保留、画舫材质配色、宣纸 UI 体系与 48 人群像程序化去重。
          </p>
        </FadeIn>

        <FadeIn delay={0.1} y={24}>
          <div className="aigc-compare__tabs" role="tablist" aria-label="选择前后对比案例">
            {beforeAfterPairs.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`aigc-tab-pill ${idx === activeIdx ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                {item.tab}
              </button>
            ))}
          </div>

          <div className="aigc-compare__card">
            <BeforeAfterSlider pair={pair} />

            <div className="aigc-compare__meta">
              <div className="aigc-compare__meta-head">
                <span className="aigc-chip">{pair.badge}</span>
                <h3>{pair.title}</h3>
              </div>
              <p className="aigc-compare__insight">{pair.insight}</p>
              <div className="aigc-compare__source">{pair.sourceNote}</div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

/* ==========================================================================
   2.5 《代号：乐园》实机与美术视觉全集画廊（分类筛选 + 全屏灯箱）
   ========================================================================== */
function LeyuanGallerySection({ onOpenLightbox }) {
  const [cat, setCat] = useState('all')
  const items = cat === 'all' ? leyuanGalleryItems : leyuanGalleryItems.filter(it => it.cat === cat)

  return (
    <section id="gallery" className="aigc-section aigc-gallery">
      <div className="aigc-container">
        <FadeIn delay={0} y={28} className="aigc-section__head">
          <span className="aigc-eyebrow">
            <Images size={14} />
            <span>《代号：乐园》实机光影 · 战斗法术 · 美术包装全集</span>
          </span>
          <h2 className="hero-heading aigc-section__title">更多实机与美术视觉展示</h2>
          <p className="aigc-section__desc">
            涵盖 4K 引擎场景取景、无 HUD 夜战法术特效实机与兵器谱 / 法术录平面视觉包装——点击任意画面即可全屏高清放大检视细节。
          </p>
        </FadeIn>

        <div className="aigc-compare__tabs" role="tablist" aria-label="筛选《代号：乐园》实机与美术图">
          {leyuanGalleryCategories.map(c => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              className={`aigc-tab-pill ${cat === c.id ? 'is-active' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="aigc-gallery__grid">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="aigc-gallery__card"
              onClick={() => onOpenLightbox(items, idx)}
              aria-label={`放大查看 ${item.title}`}
            >
              <div className="aigc-gallery__media">
                <img src={item.src} alt={item.title} loading="lazy" />
                <span className="aigc-gallery__zoom" aria-hidden="true">
                  <Expand size={15} />
                </span>
                <span className="aigc-gallery__cat">{item.catLabel}</span>
              </div>
              <div className="aigc-gallery__info">
                <h3>{item.title}</h3>
                <p>{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function LightboxModal({ state, onClose, onStep }) {
  const active = state ? state.items[state.index] : null

  useEffect(() => {
    if (!state) return
    const onKey = e => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onStep(-1)
      if (e.key === 'ArrowRight') onStep(1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [state, onClose, onStep])

  return (
    <AnimatePresence>
      {state && active && (
        <motion.div
          className="aigc-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="aigc-lightbox__backdrop" onClick={onClose} />
          <motion.div
            className="aigc-lightbox__dialog"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
          >
            <div className="aigc-lightbox__top">
              <div className="aigc-lightbox__titles">
                <span className="aigc-chip">{active.catLabel}</span>
                <strong>{active.title}</strong>
                <small>
                  {state.index + 1} / {state.items.length}
                </small>
              </div>
              <button type="button" className="mira-modal__close" onClick={onClose} aria-label="关闭大图">
                <X size={20} />
              </button>
            </div>

            <div className="aigc-lightbox__stage">
              <button
                type="button"
                className="aigc-lightbox__nav aigc-lightbox__nav--prev"
                onClick={() => onStep(-1)}
                aria-label="上一张"
              >
                <ChevronLeft size={22} />
              </button>
              <img src={active.src} alt={active.title} />
              <button
                type="button"
                className="aigc-lightbox__nav aigc-lightbox__nav--next"
                onClick={() => onStep(1)}
                aria-label="下一张"
              >
                <ChevronRight size={22} />
              </button>
            </div>

            <p className="aigc-lightbox__caption">{active.caption}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ==========================================================================
   3. WHITE SHEET: 5-STAGE ART & ENGINE PIPELINE
   ========================================================================== */
function PipelineSection() {
  return (
    <section id="pipeline" className="mira-services aigc-pipeline">
      <div className="mira-services__inner">
        <FadeIn delay={0} y={32}>
          <p className="aigc-pipeline__eyebrow">美术制作流程 × 引擎表现全链路</p>
          <h2 className="mira-services__heading aigc-pipeline__heading">从原画到引擎实机</h2>
        </FadeIn>

        <div className="mira-services__list">
          {pipelineStages.map((item, i) => (
            <FadeIn key={item.num} delay={i * 0.06} y={24}>
              <article className="mira-service-row">
                <span className="mira-service-row__num">{item.num}</span>
                <div className="mira-service-row__info">
                  <span className="aigc-pipeline__sub">{item.subtitle}</span>
                  <h3>{item.stage}</h3>
                  <p>{item.desc}</p>
                  <div className="mira-service-row__tools">
                    {item.proof.map(p => (
                      <span key={p}>{p}</span>
                    ))}
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ==========================================================================
   4. AI CODING DECK + TWO END-TO-END AI-BUILT GAME CASES
   ========================================================================== */
function AiCodingAndCasesSection({ onOpenContact }) {
  const [codeIdx, setCodeIdx] = useState(0)
  const activeCode = aiCodeTabs[codeIdx]

  return (
    <section id="ai-coding" className="mira-projects aigc-dark-sheet">
      <div className="aigc-container">
        <FadeIn delay={0} y={32} className="aigc-section__head">
          <span className="aigc-eyebrow">
            <Terminal size={14} />
            <span>驾驭 AI 写代码 · 真实工程脚本与回归护栏</span>
          </span>
          <h2 className="hero-heading aigc-section__title">AI 编程不是抽卡，而是管线工程</h2>
          <p className="aigc-section__desc">
            以下均摘自《代号：乐园》本地真实工具脚本——通过定义清晰约束、编写资产与渲染自动化脚手架、配合无头引擎探针回归，把 AI 编程稳定推进到可发布成品。
          </p>
        </FadeIn>

        {/* Interactive Authentic Code / Workflow Deck */}
        <FadeIn delay={0.1} y={24} className="aigc-code-deck">
          <div className="aigc-code-deck__tabs" role="tablist" aria-label="切换真实工程脚本">
            {aiCodeTabs.map((tab, i) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={i === codeIdx}
                className={`aigc-tab-pill ${i === codeIdx ? 'is-active' : ''}`}
                onClick={() => setCodeIdx(i)}
              >
                <Code2 size={14} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="aigc-code-window">
            <div className="aigc-code-window__bar">
              <div className="aigc-code-window__dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="aigc-code-window__file">{activeCode.file}</span>
              <span className="aigc-code-window__tag">{activeCode.tag}</span>
            </div>
            <p className="aigc-code-window__summary">{activeCode.summary}</p>
            <pre className="aigc-code-window__pre">
              <code>{activeCode.code}</code>
            </pre>
          </div>
        </FadeIn>

        {/* Two End-to-End AI-Built Game Cases */}
        <div id="cases" className="aigc-cases">
          <FadeIn delay={0} y={28} className="aigc-section__head">
            <span className="aigc-eyebrow">
              <Layers size={14} />
              <span>双核心案例 · 3D 旗舰落地 × 单人 AI 从头搓游戏</span>
            </span>
            <h2 className="hero-heading aigc-section__title">两套完整可玩游戏实证</h2>
          </FadeIn>

          <div className="aigc-cases__list">
            {flagshipAiGames.map(game => (
              <FadeIn key={game.id} delay={0.08} y={28}>
                <article className="aigc-case-card">
                  <div className="aigc-case-card__head">
                    <div className="aigc-case-card__id">
                      <span className="mira-project-card__num">{game.index}</span>
                      <div>
                        <span className="aigc-case-card__badge">{game.badge}</span>
                        <h3>{game.title}</h3>
                        <p className="aigc-case-card__sub">{game.subtitle}</p>
                      </div>
                    </div>
                    <LiveProjectButton
                      label={game.link.label}
                      href={game.link.href}
                    />
                  </div>

                  <div className="aigc-case-card__body">
                    <div className="aigc-case-card__info">
                      <ul className="aigc-case-card__points">
                        {game.highlights.map(pt => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>

                      {game.secondary.length > 0 && (
                        <div className="aigc-case-card__mini-grid">
                          {game.secondary.map((imgSrc, idx) => (
                            <div key={imgSrc} className="aigc-case-card__mini-shot">
                              <img src={imgSrc} alt={`${game.title} 实机场景 ${idx + 1}`} loading="lazy" />
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mira-flow-tags">
                        {game.tags.map(t => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </div>

                    <div className="aigc-case-card__visual">
                      <img src={game.cover} alt={game.title} loading="lazy" />
                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>

        {/* Supporting Proof Strip */}
        <FadeIn delay={0.1} y={24} className="aigc-support">
          <div className="aigc-support__head">
            <span>延伸实战与游戏理解底盘</span>
          </div>
          <div className="aigc-support__grid">
            {supportingProofs.map(item => (
              <a
                key={item.title}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noreferrer' : undefined}
                className="aigc-support__card"
              >
                <span className="aigc-support__tag">{item.tag}</span>
                <h4>{item.title}</h4>
                <strong className="aigc-support__stat">{item.stat}</strong>
                <p>{item.desc}</p>
                <span className="aigc-support__cta">
                  {item.cta} <ArrowUpRight size={14} />
                </span>
              </a>
            ))}
          </div>
        </FadeIn>

        {/* Footer */}
        <footer id="contact" className="mira-footer">
          <FadeIn delay={0.08} y={24} className="mira-footer__cta">
            <h2 className="hero-heading mira-footer__heading">一起用 AI 做更好的游戏</h2>
            <div className="mira-footer__actions">
              <ContactButton label="联系我" onClick={onOpenContact} />
              <LiveProjectButton label="系统策划主站" href="./index.html" />
              <LiveProjectButton label="6,660 小时游戏经历" href="./game-experience.html" />
            </div>
          </FadeIn>

          <div className="mira-footer__bar">
            <span>© 2026 {aigcProfile.name} · {aigcProfile.education}</span>
            <span>{aigcProfile.email}</span>
            <a href="#top">返回顶部 ↑</a>
          </div>
        </footer>
      </div>
    </section>
  )
}

/* ==========================================================================
   CONTACT MODAL
   ========================================================================== */
function AigcContactModal({ open, onClose }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = e => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const copyMail = async () => {
    try {
      await navigator.clipboard.writeText(aigcProfile.email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = aigcProfile.email
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2600)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="mira-modal"
          role="dialog"
          aria-modal="true"
          aria-label="联系计铭一"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="mira-modal__backdrop" onClick={onClose} />
          <motion.div
            className="mira-modal__card"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="mira-modal__head">
              <span className="hero-heading mira-modal__title">联系合作</span>
              <button type="button" className="mira-modal__close" onClick={onClose} aria-label="关闭">
                <X size={20} />
              </button>
            </div>
            <p className="mira-modal__desc">如需联系面试或查看工程细节，可直接复制邮箱或发送邮件：</p>

            <button type="button" className="mira-modal__email" onClick={copyMail}>
              <span>{aigcProfile.email}</span>
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>

            {copied && <div className="mira-modal__toast">✓ 邮箱已复制到剪贴板！</div>}

            <div className="mira-modal__actions">
              <a
                href={`mailto:${aigcProfile.email}?subject=${encodeURIComponent('AIGC / AI 游戏岗位面试联系')}`}
                className="mira-contact-btn"
              >
                <Mail size={16} />
                <span>直接发送邮件</span>
              </a>
              <a href="./index.html" className="mira-live-btn">
                返回系统策划主站 ↗
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function AigcPortfolioApp() {
  const [contactOpen, setContactOpen] = useState(false)
  const [lightbox, setLightbox] = useState(null)

  const openLightbox = useCallback((items, index) => {
    setLightbox({ items, index })
  }, [])

  const stepLightbox = useCallback(delta => {
    setLightbox(prev => {
      if (!prev) return null
      const len = prev.items.length
      return { ...prev, index: (prev.index + delta + len) % len }
    })
  }, [])

  return (
    <div className="mira-shell aigc-shell">
      <ScrollProgressBar />
      <AigcFloatingNav onOpenContact={() => setContactOpen(true)} />

      <AigcHero onOpenContact={() => setContactOpen(true)} />
      <CompareSection />
      <LeyuanGallerySection onOpenLightbox={openLightbox} />
      <PipelineSection />
      <AiCodingAndCasesSection onOpenContact={() => setContactOpen(true)} />

      <AigcContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <LightboxModal
        state={lightbox}
        onClose={() => setLightbox(null)}
        onStep={stepLightbox}
      />
    </div>
  )
}
