import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { projects } from '../data.js'
import { playUiTone } from '../utils/sound.js'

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
              <div className="drawer-visual">
                <img src={project.image} alt={project.alt} />
                <div className="drawer-visual__caption">
                  <span>{project.tagline}</span>
                  <span className="mono-label">{project.role}</span>
                </div>
              </div>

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
                <span className="mono-label">设计方法 · 问题 — 结构 — 验证</span>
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
                    <span className="mono-label">03 · 落地验证</span>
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
                <span className="mono-label">核心亮点与工具栈</span>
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
                  完成审阅 · 返回列表
                </button>
              )}
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
