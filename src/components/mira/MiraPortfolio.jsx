import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Layers, Mail, Sparkles, X } from 'lucide-react'
import { profile, projects } from '../../data.js'
import ProjectDrawer from '../ProjectDrawer.jsx'
import {
  AnimatedText,
  ContactButton,
  CornerProp,
  FadeIn,
  LiveProjectButton,
  Magnet,
  ScrollProgressBar,
} from './Primitives.jsx'

const BASE = import.meta.env.BASE_URL
const PLAYLOG_HREF = import.meta.env.VITE_SINGLE_FILE === '1' ? '#/playlog' : './game-experience.html'
const HERO_PORTRAIT_URL = BASE + 'art/hero-gamepad.png'

const CORNER_PROPS = {
  tl: BASE + 'art/prop-ring.png',
  tr: BASE + 'art/prop-cube.png',
  bl: BASE + 'art/prop-star.png',
  br: BASE + 'art/prop-cursor.png',
}

// 100% Cohesive Curated Game-World & Telemetry Marquee (Chinese Localized)
const MARQUEE_ROW_1 = [
  { type: 'image', src: BASE + 'art/leyuan-shadowplay.jpg', title: '代号：乐园 · 皮影戏楼', tag: 'Godot 4.7 · 非遗皮影实机', projectId: 'daihao-leyuan' },
  { type: 'stat', big: '6,660', unit: '小时', sub: '累计深度游戏时长', caption: '端游主机 4,660 小时 · 移动端 2,000 小时', href: PLAYLOG_HREF },
  { type: 'image', src: BASE + 'art/campus-world-2d.jpg', title: 'My Campus L.I.F.E.', tag: 'AI 辅助 · 2D 像素叙事', projectId: 'campus-life' },
  { type: 'image', src: BASE + 'art/leyuan-forest.jpg', title: '代号：乐园 · 日间林场', tag: '三图采集 · 体素自然生态', projectId: 'daihao-leyuan' },
  { type: 'stat', big: '92%', sub: '玩家实测好评率', caption: '《五行墨灵》300+ 玩家深度调研', projectId: 'wuxing-moling' },
  { type: 'image', src: BASE + 'art/dream-train-2d.jpg', title: '梦的末班车', tag: 'TapTap 聚光灯 · 策略模拟', projectId: 'last-train-of-dreams' },
  { type: 'image', src: BASE + 'art/leyuan-hall.jpg', title: '代号：乐园 · 重檐主殿', tag: '传统营造 · 暮色光影实机', projectId: 'daihao-leyuan' },
]

const MARQUEE_ROW_2 = [
  { type: 'image', src: BASE + 'art/wuxing-world-2d.jpg', title: '五行墨灵', tag: '腾讯游戏创作大赛 · 回合 RPG', projectId: 'wuxing-moling' },
  { type: 'image', src: BASE + 'art/leyuan-bridge.jpg', title: '代号：乐园 · 游园拱桥', tag: '河道空间动线 · 天灯暮色', projectId: 'daihao-leyuan' },
  { type: 'stat', big: '4 + 2', sub: '可玩原型与系统策划案', caption: '4 款实机原型 + 2 份商业系统拆解', href: '#projects' },
  { type: 'image', src: BASE + 'art/yanyun-world-2d.jpg', title: '燕云十六声 · 商城系统', tag: '商业化商城 · 八大页签拆解', projectId: 'yanyun-shop' },
  { type: 'image', src: BASE + 'art/leyuan-hall.jpg', title: '代号：乐园 · 暮色殿宇', tag: '守园传艺 · 3D 实机场景', projectId: 'daihao-leyuan' },
  { type: 'image', src: BASE + 'art/arena-world-2d.jpg', title: '荒野乱斗 · 角色养成', tag: '养成循环 · 数值经济拆解', projectId: 'brawl-stars' },
  { type: 'stat', big: '全流程', sub: '引擎原型 × AI 提效', caption: '问题定义 → 结构设计 → 原型验证', href: '#services' },
]

const SERVICES_LIST = [
  {
    num: '01',
    name: '系统策划与架构设计',
    desc: '具备完整系统策划案撰写经验，能独立完成系统框架梳理、功能拆解、交互状态机流程、字段级配置表与商业化闭环设计；关注叙事与战斗融合及数值平衡。',
    tools: ['系统框架', '功能拆解', '状态机流程', 'Excel 配置表'],
  },
  {
    num: '02',
    name: '引擎实机原型验证',
    desc: '熟练掌握 Godot 4.7 与 Unity 引擎，能独立完成 3D/2D 场景搭建、交互逻辑、动画反馈与资源配置，把抽象策划方案快速落地为可上手实测的玩法原型。',
    tools: ['Godot 4.7', 'Unity', '3D 建造与交互', '双端实机导出'],
  },
  {
    num: '03',
    name: 'AI 辅助开发工作流',
    desc: '深度运用 Codex、Claude Code 与 Gemini Gem 等 AI Agent 赋能游戏开发，覆盖代码生成与迭代、模块化像素/概念资产生成及自定义策划效率工具搭建。',
    tools: ['Codex', 'Claude Code', 'Gemini Gem', '原型提效管线'],
  },
  {
    num: '04',
    name: '商业化与数值系统拆解',
    desc: '依托 6,660 小时跨平台深度游玩经验，擅长从玩家体感出发逆向拆解商城架构、多线角色养成、边际强度曲线与付费转化逻辑，提出可执行的调优提案。',
    tools: ['商业化商城', '养成循环', '边际强度曲线', '竞品拆解'],
  },
  {
    num: '05',
    name: '空间思维与交互表达',
    desc: '源于中国矿业大学（211）环境设计专业背景，熟练运用 Axure、XMind、Excel、PS、Blender 与 SketchUp，以空间秩序思维推进需求分析与可视化方案汇报。',
    tools: ['Axure', 'XMind', 'Blender', 'SketchUp / PS'],
  },
]

const TOOLKIT_RIBBON = [
  'Godot 4.7',
  'Unity',
  'Codex',
  'Claude Code',
  'Gemini Gem',
  'Axure',
  'XMind',
  'Excel 数值配置',
  'Blender',
  'SketchUp',
  'Photoshop',
]

const PROJECT_COLLAGE_IMAGES = {
  'daihao-leyuan': [BASE + 'art/leyuan-hall.jpg', BASE + 'art/leyuan-bridge.jpg'],
}

/* ==========================================================================
   FLOATING SCROLL-AWARE GLASS NAV PILL (Visible only after scrolling past Hero)
   ========================================================================== */
function FloatingNav({ onOpenContact }) {
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('about')

  useEffect(() => {
    const sections = ['about', 'services', 'projects']
    const onScroll = () => {
      const threshold = window.innerHeight * 0.62
      setVisible(window.scrollY > threshold)
      const marker = window.scrollY + window.innerHeight * 0.35
      for (const id of sections) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= marker) setActive(id)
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
          aria-label="快捷悬浮导航"
          initial={{ opacity: 0, y: -24, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -24, x: '-50%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <a href="#top" className="mira-float-nav__brand">
            计铭一
          </a>
          <a href="#about" className={active === 'about' ? 'is-active' : ''}>
            关于我
          </a>
          <a href="#services" className={active === 'services' ? 'is-active' : ''}>
            核心能力
          </a>
          <a href="#projects" className={active === 'projects' ? 'is-active' : ''}>
            作品集
          </a>
          <a href={PLAYLOG_HREF} className="mira-float-nav__log">
            游戏经历 ↗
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
   1. HERO SECTION
   ========================================================================== */
function HeroSection({ onOpenContact }) {
  return (
    <section id="top" className="mira-hero">
      {/* Subtle Ambient Plum-Magenta Velvet Aura */}
      <div className="mira-hero__aura" aria-hidden="true" />

      <FadeIn immediate delay={0} y={-20} className="mira-nav-wrap">
        <nav className="mira-nav" aria-label="主导航">
          <a href="#about">关于我</a>
          <a href="#services">核心能力</a>
          <a href="#projects">作品集</a>
          <a href={PLAYLOG_HREF}>游戏经历</a>
        </nav>
      </FadeIn>

      <div className="mira-hero__heading-wrap">
        <FadeIn immediate delay={0.12} y={36}>
          <h1 className="hero-heading mira-hero__h1">你好，我是计铭一</h1>
        </FadeIn>
      </div>

      {/* Centered Magnetic 3D Floating Male Portrait with subtle 3D mouse tilt & idle levitation */}
      <div className="mira-hero__portrait-anchor">
        <div className="mira-hero__portrait-glow" aria-hidden="true" />
        <FadeIn immediate delay={0.48} y={28}>
          <Magnet
            padding={160}
            strength={3.4}
            tilt
            activeTransition="transform 0.28s ease-out"
            inactiveTransition="transform 0.65s ease-in-out"
          >
            <motion.img
              src={HERO_PORTRAIT_URL}
              alt="黑曜半透 3D 未来游戏手柄：熏黑透明外壳显露精密机械与紫橙微光核心"
              className="mira-hero__portrait"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </Magnet>
        </FadeIn>
      </div>

      {/* Bottom Bar */}
      <div className="mira-hero__bottom">
        <FadeIn immediate delay={0.45} y={20}>
          <ContactButton label="联系我" onClick={onOpenContact} />
        </FadeIn>
      </div>
    </section>
  )
}

/* ==========================================================================
   2. MARQUEE SECTION (100% Cohesive Curated Game Worlds & Telemetry Strip)
   ========================================================================== */
function MarqueeTile({ item, onSelectProject }) {
  if (item.type === 'stat') {
    const content = (
      <div className="mira-marquee__stat-tile">
        <span className="mira-marquee__stat-sub">{item.sub}</span>
        <strong className="hero-heading">
          {item.big}
          {item.unit && <em className="mira-marquee__stat-unit">{item.unit}</em>}
        </strong>
        <span className="mira-marquee__stat-cap">{item.caption}</span>
      </div>
    )
    if (item.projectId) {
      return (
        <button
          type="button"
          className="mira-marquee__tile mira-marquee__tile--interactive"
          onClick={() => onSelectProject(item.projectId)}
        >
          {content}
        </button>
      )
    }
    return (
      <a href={item.href} className="mira-marquee__tile mira-marquee__tile--interactive">
        {content}
      </a>
    )
  }

  return (
    <button
      type="button"
      className="mira-marquee__tile mira-marquee__tile--interactive"
      onClick={() => item.projectId && onSelectProject(item.projectId)}
      aria-label={`查看 ${item.title} 系统蓝图`}
    >
      <img src={item.src} alt={item.title} loading="lazy" />
      <div className="mira-marquee__caption">
        <div>
          <small>{item.tag}</small>
          <strong>{item.title}</strong>
        </div>
        <ArrowUpRight size={16} />
      </div>
    </button>
  )
}

function MarqueeSection({ onInspectById }) {
  const sectionRef = useRef(null)
  const row1Ref = useRef(null)
  const row2Ref = useRef(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const el = sectionRef.current
      if (!el) return
      const sectionTop = el.offsetTop
      const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3
      if (row1Ref.current) {
        row1Ref.current.style.transform = `translate3d(${(offset - 920).toFixed(1)}px, 0, 0)`
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translate3d(${(-(offset - 180)).toFixed(1)}px, 0, 0)`
      }
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const tripled1 = [...MARQUEE_ROW_1, ...MARQUEE_ROW_1, ...MARQUEE_ROW_1]
  const tripled2 = [...MARQUEE_ROW_2, ...MARQUEE_ROW_2, ...MARQUEE_ROW_2]

  return (
    <section ref={sectionRef} className="mira-marquee" aria-label="游戏世界与系统画廊">
      <div className="mira-marquee__label">
        <Layers size={14} />
        <span>可玩世界与数据画廊 · 点击任意卡片展开系统蓝图</span>
      </div>
      <div className="mira-marquee__mask">
        <div className="mira-marquee__stack">
          <div ref={row1Ref} className="mira-marquee__row">
            {tripled1.map((item, i) => (
              <MarqueeTile key={`r1-${i}`} item={item} onSelectProject={onInspectById} />
            ))}
          </div>
          <div ref={row2Ref} className="mira-marquee__row">
            {tripled2.map((item, i) => (
              <MarqueeTile key={`r2-${i}`} item={item} onSelectProject={onInspectById} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ==========================================================================
   3. ABOUT SECTION (Scroll-Parallax 3D Corner Props + Character Reveal + PlaytimeCard)
   ========================================================================== */
function AboutSection({ onOpenContact }) {
  const aboutStory =
    '你好，我是计铭一（中国矿业大学 211 环境设计），一名专注系统框架、数值体验与可玩原型的游戏系统策划。累计 6,660 小时跨平台深度游玩，习惯用“问题—结构—验证”推进设计，并结合 Godot、Unity 与 AI Agent 把每个灵感做成可触摸的世界。让我们一起创造下一个世界！'

  return (
    <section id="about" className="mira-about">
      <div className="mira-about__aura" aria-hidden="true" />

      {/* 4 Obsidian-Chrome 3D Props with real scroll parallax + gentle 3D float */}
      <CornerProp
        src={CORNER_PROPS.tl}
        className="mira-prop--tl"
        delay={0.1}
        fromX={-80}
        parallaxOffset={-36}
        floatDuration={5.2}
      />
      <CornerProp
        src={CORNER_PROPS.bl}
        className="mira-prop--bl"
        delay={0.22}
        fromX={-80}
        parallaxOffset={42}
        floatDuration={6.0}
      />
      <CornerProp
        src={CORNER_PROPS.tr}
        className="mira-prop--tr"
        delay={0.15}
        fromX={80}
        parallaxOffset={-40}
        floatDuration={5.6}
      />
      <CornerProp
        src={CORNER_PROPS.br}
        className="mira-prop--br"
        delay={0.28}
        fromX={80}
        parallaxOffset={38}
        floatDuration={6.4}
      />

      <div className="mira-about__content">
        <div className="mira-about__head-and-text">
          <FadeIn delay={0} y={36}>
            <h2 className="hero-heading mira-section-heading">关于我</h2>
          </FadeIn>

          <AnimatedText text={aboutStory} className="mira-about__para" />
        </div>

        {/* Unified 4-Card Native Plum-Glass Telemetry Grid */}
        <FadeIn delay={0.14} y={24} className="mira-about__telemetry">
          <div className="mira-about__pills">
            <a href={PLAYLOG_HREF} className="mira-about__stat mira-about__stat--featured">
              <strong>
                6,660<em className="mira-stat-unit">小时</em>
              </strong>
              <span>累计深度游戏时长</span>
              <small>36 款跨平台记录 · 查看经历 ↗</small>
            </a>
            <a href="#projects" className="mira-about__stat">
              <strong>6+</strong>
              <span>可玩原型 &amp; 系统案</span>
              <small>4 款实机 · 2 份商业拆解</small>
            </a>
            <button
              type="button"
              className="mira-about__stat"
              onClick={() => document.getElementById('project-wuxing-moling')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <strong>92%</strong>
              <span>300+ 玩家调研好评</span>
              <small>87% 期待后续内容</small>
            </button>
            <div className="mira-about__stat">
              <strong>矿大 211</strong>
              <span>中国矿业大学 · 环境设计</span>
              <small>2025.09 — 2029.06</small>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.22} y={20}>
          <ContactButton label="联系我" onClick={onOpenContact} />
        </FadeIn>
      </div>
    </section>
  )
}

/* ==========================================================================
   4. SERVICES / CAPABILITIES SECTION (Pure White #FFFFFF Interactive Sheet)
   ========================================================================== */
function ServicesSection() {
  return (
    <section id="services" className="mira-services">
      <div className="mira-services__inner">
        <FadeIn delay={0} y={36}>
          <h2 className="mira-services__heading">核心能力</h2>
        </FadeIn>

        <div className="mira-services__list">
          {SERVICES_LIST.map((item, i) => (
            <FadeIn key={item.num} delay={i * 0.06} y={28}>
              <article className="mira-service-row">
                <span className="mira-service-row__num">{item.num}</span>
                <div className="mira-service-row__info">
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                  <div className="mira-service-row__tools">
                    {item.tools.map(t => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.15} y={20} className="mira-toolkit-ribbon">
          <span className="mira-toolkit-ribbon__label">核心工具栈 //</span>
          <div className="mira-toolkit-ribbon__chips">
            {TOOLKIT_RIBBON.map(item => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

/* ==========================================================================
   5. PROJECTS SECTION (Sticky-Stacking Scaling Cards + Quick-Jump Bar)
   ========================================================================== */
function StickyProjectCard({ project, index, total, onInspect }) {
  const wrapRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  })

  const targetScale = 1 - (total - 1 - index) * 0.03
  const scale = useTransform(scrollYProgress, [0.35, 1], [1, targetScale])
  const extraImgs = PROJECT_COLLAGE_IMAGES[project.id] || [null, null]

  return (
    <div ref={wrapRef} id={`project-${project.id}`} className="mira-project-slot">
      <motion.article
        className="mira-project-card"
        style={{
          scale,
          top: `calc(5.2rem + ${index * 20}px)`,
          '--card-glow': project.palette?.soft || 'rgba(181, 197, 208, 0.12)',
        }}
      >
        {/* Top Row: Huge Number + Category & Title + Live Project Buttons */}
        <div className="mira-project-card__top">
          <div className="mira-project-card__id">
            <span className="mira-project-card__num">{project.index}</span>
            <div className="mira-project-card__titles">
              <span className="mira-project-card__cat">
                {project.tierLabel} · {project.category} · {project.role} · {project.date}
              </span>
              <h3>{project.title}</h3>
            </div>
          </div>

          <div className="mira-project-card__btns">
            <LiveProjectButton
              label="系统蓝图"
              onClick={() => onInspect(project)}
              className="mira-live-btn--subtle"
            />
            {project.link?.href ? (
              <LiveProjectButton label={project.link.shortLabel} href={project.link.href} />
            ) : (
              <LiveProjectButton label="查看详情" onClick={() => onInspect(project)} />
            )}
          </div>
        </div>

        {/* Bottom Row: Exact 40% Left (2 Stacked) + 60% Right (1 Tall Visual) */}
        <div className="mira-project-card__collage">
          <div className="mira-collage-left">
            {project.id === 'daihao-leyuan' && extraImgs[0] ? (
              <div
                className="mira-collage-tile mira-collage-tile--sm mira-collage-tile--clickable"
                onClick={() => onInspect(project)}
              >
                <img src={extraImgs[0]} alt={`${project.title} 重檐主殿黄昏实机`} loading="lazy" />
                <div className="mira-tile-vignette" aria-hidden="true" />
                <span className="mira-tile-chip">传统营造 · 实机画面</span>
              </div>
            ) : (
              <div className="mira-collage-tile mira-collage-tile--sm mira-collage-info">
                <div className="mira-info-head">
                  <Sparkles size={15} />
                  <span>{project.eyebrow}</span>
                </div>
                <p className="mira-info-summary">{project.summary}</p>
                {project.metrics ? (
                  <div className="mira-info-metrics">
                    {project.metrics.map(m => (
                      <span key={m.label}>
                        <strong>{m.value}</strong> {m.label}
                      </span>
                    ))}
                  </div>
                ) : (
                  project.note && <div className="mira-info-note">✦ {project.note}</div>
                )}
              </div>
            )}

            {project.id === 'daihao-leyuan' && extraImgs[1] ? (
              <div
                className="mira-collage-tile mira-collage-tile--md mira-collage-tile--clickable"
                onClick={() => onInspect(project)}
              >
                <img src={extraImgs[1]} alt={`${project.title} 游园拱桥暮色实机`} loading="lazy" />
                <div className="mira-tile-vignette" aria-hidden="true" />
                <div className="mira-tile-overlay">
                  <strong>{project.caseStudy.diagramTitle}</strong>
                  <span>{project.points[0]}</span>
                </div>
              </div>
            ) : (
              <div className="mira-collage-tile mira-collage-tile--md mira-collage-flow">
                <div className="mira-flow-title">{project.caseStudy.diagramTitle}</div>
                <div className="mira-flow-grid">
                  {project.caseStudy.diagramNodes.map(node => (
                    <div key={node.step} className="mira-flow-node">
                      <span>{node.step}</span>
                      <strong>{node.title}</strong>
                      <small>{node.detail}</small>
                    </div>
                  ))}
                </div>
                <div className="mira-flow-tags">
                  {project.tags.map(t => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="mira-collage-right"
            onClick={() => onInspect(project)}
            role="button"
            tabIndex={0}
            onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onInspect(project)}
            aria-label={`展开 ${project.title} 完整系统蓝图`}
          >
            <img src={project.image} alt={project.alt} loading="lazy" />
            <div className="mira-collage-right__badge">
              <span>{project.tagline}</span>
              <span className="mira-collage-right__cta">
                展开蓝图 <ArrowUpRight size={16} />
              </span>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  )
}

function ProjectsSection({ onInspectProject, onOpenContact }) {
  return (
    <section id="projects" className="mira-projects">
      <div className="mira-projects__inner">
        <FadeIn delay={0} y={36}>
          <h2 className="hero-heading mira-section-heading mira-projects__heading">精选作品</h2>
        </FadeIn>

        {/* Quick Jump Project Index Pills */}
        <FadeIn delay={0.1} y={20} className="mira-project-jump">
          {projects.map(p => (
            <a key={p.id} href={`#project-${p.id}`} className="mira-project-jump__pill">
              <span>{p.index}</span>
              <strong>{p.shortTitle}</strong>
            </a>
          ))}
        </FadeIn>

        <div className="mira-projects__stack">
          {projects.map((p, idx) => (
            <StickyProjectCard
              key={p.id}
              project={p}
              index={idx}
              total={projects.length}
              onInspect={onInspectProject}
            />
          ))}
        </div>

        {/* Closing Contact Banner & Footer */}
        <footer id="contact" className="mira-footer">
          <FadeIn delay={0.1} y={30} className="mira-footer__cta">
            <h2 className="hero-heading mira-footer__heading">一起创造下一个世界</h2>
            <div className="mira-footer__actions">
              <ContactButton label="联系我" onClick={onOpenContact} />
              <LiveProjectButton label="6,660 小时游戏经历" href={PLAYLOG_HREF} />
            </div>
          </FadeIn>

          <div className="mira-footer__bar">
            <span>© 2026 {profile.name} · 游戏系统策划</span>
            <span>{profile.email}</span>
            <a href="#top">返回顶部 ↑</a>
          </div>
        </footer>
      </div>
    </section>
  )
}

/* ==========================================================================
   ANIMATED CONTACT MODAL
   ========================================================================== */
function ContactModal({ open, onClose }) {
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
      await navigator.clipboard.writeText(profile.email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = profile.email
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
            <p className="mira-modal__desc">
              如需联系，可直接复制邮箱或发送邮件：
            </p>

            <button type="button" className="mira-modal__email" onClick={copyMail}>
              <span>{profile.email}</span>
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>

            {copied && <div className="mira-modal__toast">✓ 邮箱已复制到剪贴板！</div>}

            <div className="mira-modal__actions">
              <a
                href={`mailto:${profile.email}?subject=${encodeURIComponent('来自作品集的面试/合作联系')}`}
                className="mira-contact-btn"
              >
                <Mail size={16} />
                <span>直接发送邮件</span>
              </a>
              <a href={PLAYLOG_HREF} className="mira-live-btn" onClick={onClose}>
                6,660 小时游戏经历 ↗
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function MiraPortfolio() {
  const [inspectedProject, setInspectedProject] = useState(null)
  const [contactOpen, setContactOpen] = useState(false)

  const inspectById = id => {
    const found = projects.find(p => p.id === id)
    if (found) setInspectedProject(found)
  }

  return (
    <div className="mira-shell">
      <ScrollProgressBar />
      <FloatingNav onOpenContact={() => setContactOpen(true)} />

      <HeroSection onOpenContact={() => setContactOpen(true)} />
      <MarqueeSection onInspectById={inspectById} />
      <AboutSection onOpenContact={() => setContactOpen(true)} />
      <ServicesSection />
      <ProjectsSection
        onInspectProject={setInspectedProject}
        onOpenContact={() => setContactOpen(true)}
      />

      <ProjectDrawer
        project={inspectedProject}
        edition="mira"
        onClose={() => setInspectedProject(null)}
        onSelectProject={setInspectedProject}
        soundEnabled={false}
      />

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  )
}
