import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Film, Play } from 'lucide-react'
import { projects } from '../data.js'
import { playUiTone } from '../utils/sound.js'

function DrawerShowreel({ projectId, videos, soundEnabled }) {
  const [pick, setPick] = useState(0)
  const [started, setStarted] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    setPick(0)
    setStarted(false)
  }, [projectId])

  const active = videos[pick] || videos[0]

  function handleSelect(index) {
    if (index === pick) return
    playUiTone('switch', soundEnabled)
    setPick(index)
    setStarted(false)
  }

  function handleStart() {
    setStarted(true)
    const el = videoRef.current
    if (!el) return
    const p = el.play()
    if (p && typeof p.catch === 'function') {
      p.catch(() => setStarted(false))
    }
  }

  return (
    <div className="drawer-showreel" aria-label="项目实机视频播放">
      <div className="drawer-showreel__head">
        <span className="mono-label">
          <Film size={12} aria-hidden="true" />
          实机演示 · {videos.length} 支视频可切换
        </span>
        <span className="drawer-showreel__specs">{active.specs}</span>
      </div>

      <div className="drawer-showreel__stage">
        <video
          key={`${projectId}-${active.id}`}
          ref={videoRef}
          className="drawer-showreel__video"
          src={active.src}
          poster={active.poster}
          controls
          playsInline
          preload="metadata"
          onPlay={() => setStarted(true)}
          onEnded={() => setStarted(false)}
        />
        {!started && (
          <button
            type="button"
            className="drawer-showreel__cover"
            onClick={handleStart}
            aria-label={`播放 ${active.title}（${active.duration}）`}
          >
            <span className="drawer-showreel__play" aria-hidden="true">
              <Play size={22} fill="currentColor" />
            </span>
            <span className="drawer-showreel__cover-caption">
              <strong>{active.title}</strong>
              <span>{active.duration}</span>
            </span>
          </button>
        )}
      </div>

      <div className="drawer-showreel__tabs" role="group" aria-label="选择播放片段">
        {videos.map((clip, i) => (
          <button
            key={clip.id}
            type="button"
            className={`drawer-showreel__tab${i === pick ? ' is-active' : ''}`}
            aria-pressed={i === pick}
            onClick={() => handleSelect(i)}
          >
            <span>{clip.index} {clip.tab}</span>
            <small>{clip.duration}</small>
          </button>
        ))}
      </div>

      <p className="drawer-showreel__desc">{active.summary}</p>
    </div>
  )
}

export default function ProjectDrawer({
  project,
  onClose,
  onSelectProject,
  soundEnabled,
}) {
  useEffect(() => {
    if (!project) return
    const onKey = e => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [project, onClose])

  const currentIdx = project ? projects.findIndex(p => p.id === project.id) : 0
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length]
  const nextProject = projects[(currentIdx + 1) % projects.length]

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="drawer-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="drawer-backdrop" onClick={onClose} />
          <motion.aside
            className="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <header className="drawer-head">
              <div>
                <span className="mono-label">
                  {project.worldCode} · {project.date}
                </span>
                <h2 id="drawer-title">{project.title}</h2>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => {
                  playUiTone('tick', soundEnabled)
                  onClose()
                }}
                aria-label="关闭项目拆解抽屉"
              >
                关闭 ×
              </button>
            </header>

            <div className="drawer-scroll">
              {project.videos?.length ? (
                <DrawerShowreel
                  projectId={project.id}
                  videos={project.videos}
                  soundEnabled={soundEnabled}
                />
              ) : (
                <div className="drawer-visual">
                  <img src={project.image} alt={project.alt} />
                  <div className="drawer-visual__caption">
                    <span>{project.tagline}</span>
                    <span className="mono-label">{project.role}</span>
                  </div>
                </div>
              )}

              {project.metrics && (
                <div className="drawer-metrics">
                  {project.metrics.map(m => (
                    <div key={m.label} className="drawer-metric-box">
                      <strong>{m.value}</strong>
                      <span>{m.label}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="drawer-section">
                <span className="mono-label">项目概述</span>
                <p className="drawer-lead">{project.summary}</p>
                {project.feedback && <p className="drawer-feedback">{project.feedback}</p>}
              </div>

              <div className="drawer-section">
                <span className="mono-label">拆解记录 · 问题 / 结构 / 验证</span>
                <div className="drawer-psv-grid">
                  <div className="drawer-psv-card">
                    <span className="mono-label">01 · 问题定义</span>
                    <p>{project.caseStudy.problem}</p>
                  </div>
                  <div className="drawer-psv-card">
                    <span className="mono-label">02 · 系统结构</span>
                    <p>{project.caseStudy.structure}</p>
                  </div>
                  <div className="drawer-psv-card">
                    <span className="mono-label">03 · 结果与验证</span>
                    <p>{project.caseStudy.verification}</p>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <span className="mono-label">系统架构 · {project.caseStudy.diagramTitle}</span>
                <div className="drawer-flow">
                  {project.caseStudy.diagramNodes.map((node, i) => (
                    <div key={node.step} className="drawer-flow__item">
                      <div className="drawer-flow__node">
                        <span className="mono-label">步骤 {node.step}</span>
                        <strong>{node.title}</strong>
                        <small>{node.detail}</small>
                      </div>
                      {i < project.caseStudy.diagramNodes.length - 1 && (
                        <span className="drawer-flow__arrow" aria-hidden="true">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="drawer-section">
                <span className="mono-label">核心内容与标签</span>
                <ul className="drawer-points">
                  {project.points.map(pt => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <div className="tag-row">
                  {project.tags.map(t => (
                    <span key={t} className="tag-chip">{t}</span>
                  ))}
                </div>
              </div>
            </div>

            <footer className="drawer-foot">
              <div className="drawer-pager">
                <button
                  type="button"
                  className="btn btn--small-ghost"
                  onClick={() => {
                    playUiTone('switch', soundEnabled)
                    onSelectProject(prevProject)
                  }}
                >
                  ← {prevProject.index} {prevProject.shortTitle}
                </button>
                <button
                  type="button"
                  className="btn btn--small-ghost"
                  onClick={() => {
                    playUiTone('switch', soundEnabled)
                    onSelectProject(nextProject)
                  }}
                >
                  {nextProject.index} {nextProject.shortTitle} →
                </button>
              </div>
              {project.link?.href ? (
                <a
                  href={project.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary"
                >
                  {project.link.label} ↗
                </a>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    playUiTone('tick', soundEnabled)
                    onClose()
                  }}
                >
                  返回作品列表
                </button>
              )}
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
