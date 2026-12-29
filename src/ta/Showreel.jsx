import { useRef, useState } from 'react'
import { Film, Play, Volume2 } from 'lucide-react'
import { FadeIn } from '../components/mira/Primitives.jsx'
import { showreelVideos } from '../showreelData.js'

export default function Showreel() {
  const [pick, setPick] = useState(0)
  const [started, setStarted] = useState(false)
  const videoRef = useRef(null)
  const active = showreelVideos[pick]

  function handleSelect(index) {
    if (index === pick) return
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
    <section id="showreel" className="ai-wrap ai-section ta-showreel" aria-label="实机演示视频">
      <FadeIn className="ta-showreel-head" y={20} duration={0.62}>
        <div>
          <div className="ai-index">SHOWREEL <i /> 实机演示 · 3 支视频</div>
          <h2 className="hero-heading">游园拾影 · 实机影像</h2>
        </div>
        <p className="ta-showreel-lead">
          在展开技术细节之前，先通过三支带声实机成片浏览画面、战斗反馈与开场叙事，点击下方卡片可随时切换。
        </p>
      </FadeIn>

      <FadeIn className="ta-reel-shell" y={24} delay={0.08} duration={0.68}>
        <div className="ta-reel-stage">
          <video
            key={active.id}
            ref={videoRef}
            className="ta-reel-video"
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
              className="ta-reel-cover"
              onClick={handleStart}
              aria-label={`播放 ${active.title}（${active.duration}）`}
            >
              <span className="ta-reel-cover-top">
                <span className="ta-reel-pill">
                  <Film size={13} aria-hidden="true" />
                  {active.index} · {active.tab}
                </span>
                <span className="ta-reel-pill is-dim">
                  <Volume2 size={13} aria-hidden="true" />
                  {active.duration}
                </span>
              </span>
              <span className="ta-reel-play-btn" aria-hidden="true">
                <Play size={28} fill="currentColor" />
              </span>
              <span className="ta-reel-cover-foot">
                <strong>{active.title}</strong>
                <span>{active.specs}</span>
              </span>
            </button>
          )}
        </div>

        <div className="ta-reel-info" aria-live="polite">
          <div className="ta-reel-info-head">
            <h3>{active.title}</h3>
            <code>{active.specs}</code>
          </div>
          <p>{active.summary}</p>
        </div>

        <div className="ta-reel-playlist" role="group" aria-label="切换实机演示视频">
          {showreelVideos.map((clip, index) => {
            const isActive = index === pick
            return (
              <button
                key={clip.id}
                type="button"
                className={`ta-reel-card${isActive ? ' is-active' : ''}`}
                aria-pressed={isActive}
                onClick={() => handleSelect(index)}
              >
                <span className="ta-reel-thumb">
                  <img src={clip.poster} alt={`${clip.title} 封面`} loading="lazy" />
                  <span className="ta-reel-dur">{clip.duration}</span>
                </span>
                <span className="ta-reel-card-body">
                  <span className="ta-reel-card-eyebrow">
                    <span>{clip.index} · {clip.tab}</span>
                    {isActive && <em className="ta-reel-now">当前播放</em>}
                  </span>
                  <strong>{clip.title}</strong>
                </span>
              </button>
            )
          })}
        </div>
      </FadeIn>
    </section>
  )
}
