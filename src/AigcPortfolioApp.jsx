import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Columns2,
  Copy,
  Cpu,
  Expand,
  Eye,
  Images,
  Layers,
  Mail,
  MoveHorizontal,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Wand2,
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
  stylizedRenderLayers,
  stylizedRenderMetrics,
  stylizedRenderPairs,
  supportingProofs,
} from './aigcData.js'
import { ContactButton, FadeIn, LiveProjectButton, ScrollProgressBar } from './components/mira/Primitives.jsx'

/* ==========================================================================
   FLOATING SCROLL-AWARE NAV
   ========================================================================== */
function AigcFloatingNav({ onOpenContact }) {
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('stylized-render')

  useEffect(() => {
    const sections = ['stylized-render', 'compare', 'gallery', 'pipeline', 'ai-coding', 'cases']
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
          <a href="#stylized-render" className={active === 'stylized-render' ? 'is-active' : ''}>
            风格化渲染
          </a>
          <a href="#compare" className={`aigc-float-hide-sm ${active === 'compare' ? 'is-active' : ''}`}>
            资产对比
          </a>
          <a href="#gallery" className={active === 'gallery' ? 'is-active' : ''}>
            实机画廊
          </a>
          <a href="#pipeline" className={`aigc-float-hide-sm ${active === 'pipeline' ? 'is-active' : ''}`}>
            引擎管线
          </a>
          <a href="#ai-coding" className={active === 'ai-coding' ? 'is-active' : ''}>
            AI 编程
          </a>
          <a href="#cases" className={`aigc-float-hide-sm ${active === 'cases' ? 'is-active' : ''}`}>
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
          <a href="#stylized-render">风格化渲染</a>
          <a href="#compare">工程对比</a>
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
            <LiveProjectButton label="体验风格化渲染前后对比 ↓" href="#stylized-render" />
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

/* ==========================================================================
   1.5 STYLIZED 2D RENDERING SHOWCASE (RAW PBR BEFORE vs STYLIZED 2D AFTER)
   ========================================================================== */
function BeforeAfterSlider({ pair, pos: controlledPos, onPosChange }) {
  const [innerPos, setInnerPos] = useState(pair.initialPos ?? 50)
  const pos = controlledPos ?? innerPos
  const setPos = onPosChange ?? setInnerPos
  const containerRef = useRef(null)
  const draggingRef = useRef(false)

  const updateFromClientX = useCallback(
    clientX => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const pct = ((clientX - rect.left) / rect.width) * 100
      setPos(Math.max(2, Math.min(98, pct)))
    },
    [setPos],
  )

  useEffect(() => {
    setPos(pair.initialPos ?? 50)
  }, [pair.id, pair.initialPos, setPos])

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
    if (e.key === 'ArrowLeft') setPos(Math.max(2, pos - 5))
    if (e.key === 'ArrowRight') setPos(Math.min(98, pos + 5))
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
        aria-label="左右拖动对比渲染前后效果"
        aria-valuemin={2}
        aria-valuemax={98}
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

function StylizedRenderSection() {
  const [sceneIdx, setSceneIdx] = useState(0)
  const [viewMode, setViewMode] = useState('split') // 'split' | 'side' | 'toggle'
  const [splitPos, setSplitPos] = useState(stylizedRenderPairs[0].initialPos ?? 50)
  const [shaderOn, setShaderOn] = useState(true)

  const pair = stylizedRenderPairs[sceneIdx]

  const selectScene = idx => {
    setSceneIdx(idx)
    setSplitPos(stylizedRenderPairs[idx].initialPos ?? 50)
    setShaderOn(true)
  }

  return (
    <section id="stylized-render" className="aigc-section aigc-render">
      <div className="aigc-container">
        <FadeIn delay={0} y={30} className="aigc-section__head">
          <span className="aigc-eyebrow">
            <Wand2 size={14} />
            <span>GODOT 4.7 自研双层风格化 2D 渲染管线 · 渲染前 vs 渲染后</span>
          </span>
          <h2 className="hero-heading aigc-section__title">风格化渲染对比实验室</h2>
          <p className="aigc-section__desc">
            以下 6 组画面均由《代号：乐园》Godot 4.7.2 Forward+ 同机位实机直出（像素级严格对齐）：左侧为关闭风格化管线的标准 3D PBR 原始渲染，右侧为开启双层风格化 2D（体素赛璐璐 + 烘焙暖光 + 1px 墨线 + 武器漫画网点）后的最终实机画面。
          </p>
        </FadeIn>

        {/* 4 Verified Real Rendering Telemetry Cards */}
        <FadeIn delay={0.06} y={20} className="aigc-render__telemetry-grid">
          {stylizedRenderMetrics.map(m => (
            <div key={m.label} className="aigc-render__metric">
              <strong>{m.value}</strong>
              <span>{m.label}</span>
              <small>{m.sub}</small>
            </div>
          ))}
        </FadeIn>

        {/* Scene Tabs */}
        <FadeIn delay={0.1} y={24}>
          <div className="aigc-compare__tabs" role="tablist" aria-label="选择风格化渲染对比场景">
            {stylizedRenderPairs.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === sceneIdx}
                className={`aigc-tab-pill ${idx === sceneIdx ? 'is-active' : ''}`}
                onClick={() => selectScene(idx)}
              >
                {item.tab}
              </button>
            ))}
          </div>

          {/* Interactive Render Inspection Frame */}
          <div className="aigc-render__card">
            <div className="aigc-render__toolbar">
              <div className="aigc-render__modes" role="group" aria-label="切换检视模式">
                <button
                  type="button"
                  className={`aigc-render__mode-btn ${viewMode === 'split' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('split')}
                >
                  <MoveHorizontal size={14} />
                  <span>拖动切分</span>
                </button>
                <button
                  type="button"
                  className={`aigc-render__mode-btn ${viewMode === 'side' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('side')}
                >
                  <Columns2 size={14} />
                  <span>左右并排</span>
                </button>
                <button
                  type="button"
                  className={`aigc-render__mode-btn ${viewMode === 'toggle' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('toggle')}
                >
                  <Eye size={14} />
                  <span>总开关切换</span>
                </button>
              </div>

              {viewMode === 'split' && (
                <div className="aigc-render__presets" aria-label="快捷切分位置">
                  <button
                    type="button"
                    className={splitPos >= 92 ? 'is-active' : ''}
                    onClick={() => setSplitPos(96)}
                  >
                    渲染前 PBR
                  </button>
                  <button
                    type="button"
                    className={splitPos > 40 && splitPos < 60 ? 'is-active' : ''}
                    onClick={() => setSplitPos(50)}
                  >
                    50% 对切
                  </button>
                  <button
                    type="button"
                    className={splitPos <= 8 ? 'is-active' : ''}
                    onClick={() => setSplitPos(4)}
                  >
                    渲染后 2D
                  </button>
                </div>
              )}

              {viewMode === 'toggle' && (
                <button
                  type="button"
                  className={`aigc-render__switch ${shaderOn ? 'is-on' : ''}`}
                  onClick={() => setShaderOn(v => !v)}
                >
                  <span className="aigc-render__switch-dot" />
                  <code>Stylized2DRenderer.set_enabled({shaderOn ? 'true' : 'false'})</code>
                </button>
              )}

              {viewMode === 'side' && (
                <span className="aigc-render__hint">同机位双屏对照 · 左：标准 PBR / 右：风格化 2D</span>
              )}
            </div>

            {viewMode === 'split' && (
              <BeforeAfterSlider pair={pair} pos={splitPos} onPosChange={setSplitPos} />
            )}

            {viewMode === 'side' && (
              <div className="aigc-render__side-grid">
                <figure className="aigc-render__side-panel">
                  <span className="aigc-compare__label aigc-compare__label--before">{pair.beforeLabel}</span>
                  <img src={pair.beforeSrc} alt={pair.beforeLabel} draggable={false} />
                </figure>
                <figure className="aigc-render__side-panel">
                  <span className="aigc-compare__label aigc-compare__label--after">{pair.afterLabel}</span>
                  <img src={pair.afterSrc} alt={pair.afterLabel} draggable={false} />
                </figure>
              </div>
            )}

            {viewMode === 'toggle' && (
              <div
                className="aigc-render__toggle-stage"
                role="button"
                tabIndex={0}
                onClick={() => setShaderOn(v => !v)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setShaderOn(v => !v)
                  }
                }}
                aria-label="点击画面一键切换渲染前与渲染后效果"
              >
                <img
                  src={shaderOn ? pair.afterSrc : pair.beforeSrc}
                  alt={shaderOn ? pair.afterLabel : pair.beforeLabel}
                  draggable={false}
                />
                <span
                  className={`aigc-compare__label ${
                    shaderOn ? 'aigc-compare__label--after' : 'aigc-compare__label--before'
                  }`}
                >
                  {shaderOn ? pair.afterLabel : pair.beforeLabel}
                </span>
                <span className="aigc-render__tap-tip">点击画面实时切换：渲染前 PBR ↔ 渲染后风格化 2D</span>
              </div>
            )}

            {/* Technical Readout Below Viewport */}
            <div className="aigc-render__meta">
              <div className="aigc-render__meta-main">
                <div className="aigc-compare__meta-head">
                  <span className="aigc-chip">{pair.badge}</span>
                  <h3>{pair.title}</h3>
                </div>
                <p className="aigc-compare__insight">{pair.insight}</p>
                <div className="aigc-render__passes">
                  {pair.passes.map(p => (
                    <span key={p}>{p}</span>
                  ))}
                </div>
              </div>

              <aside className="aigc-render__stats-box" aria-label="本机位引擎性能留档">
                <span className="aigc-render__stats-title">实机抓帧性能留档</span>
                <div>
                  <small>Draw Calls（关 → 开）</small>
                  <strong>{pair.telemetry.drawCalls}</strong>
                </div>
                <div>
                  <small>资产覆盖</small>
                  <strong>{pair.telemetry.adapted}</strong>
                </div>
                <div>
                  <small>核心着色器模块</small>
                  <code>{pair.telemetry.shaders}</code>
                </div>
              </aside>
            </div>
          </div>

          {/* 3-Layer Pipeline Architecture Strip */}
          <div className="aigc-render__arch">
            {stylizedRenderLayers.map(layer => (
              <article key={layer.step} className="aigc-render__arch-card">
                <span className="aigc-render__arch-step">{layer.step}</span>
                <h4>{layer.title}</h4>
                <code>{layer.file}</code>
                <p>{layer.desc}</p>
              </article>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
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
      <StylizedRenderSection />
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
