import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  Camera,
  Compass,
  Film,
  Layers,
  MoveHorizontal,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { Options } from './UI'
import { PASS_MODES, SCENES, STYLES } from './stylized/presets'

export default function StylizedLab({ standalone = false } = {}) {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const engineRef = useRef(null)
  const draggingSplit = useRef(false)

  const reduced = useReducedMotion()
  const [status, setStatus] = useState('idle') // idle | loading | ready | fallback
  const [sceneLoading, setSceneLoading] = useState(false)
  const [sceneIdx, setSceneIdx] = useState(0)
  const [styleIdx, setStyleIdx] = useState(0)
  const [passIdx, setPassIdx] = useState(0)
  const [compareOn, setCompareOn] = useState(false)
  const [splitPos, setSplitPos] = useState(0.42)
  const [playing, setPlaying] = useState(!reduced)
  const [autoOrbit, setAutoOrbit] = useState(!reduced)
  const [steppedFps, setSteppedFps] = useState(false)
  const [fps, setFps] = useState(60)
  const [exporting, setExporting] = useState(false)
  const [paramsMap, setParamsMap] = useState(() =>
    Object.fromEntries(STYLES.map((s) => [s.id, { ...s.defaults }]))
  )

  const activeStyle = STYLES[styleIdx]
  const activeScene = SCENES[sceneIdx]
  const activeParams = paramsMap[activeStyle.id]

  // Lazy-init WebGL 2 multi-pass engine when scrolled near viewport
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    let mounted = true

    const handleLost = () => {
      if (!mounted) return
      setStatus('fallback')
      engineRef.current?.dispose()
      engineRef.current = null
    }
    el.addEventListener('webglcontextlost', handleLost)

    const boot = async () => {
      if (engineRef.current || !mounted) return
      setStatus('loading')
      try {
        const { createStylizedEngine } = await import('./stylized/pipeline')
        if (!mounted) return
        const engine = createStylizedEngine(el, {
          onSceneReady: () => {
            if (mounted) {
              setStatus('ready')
              setSceneLoading(false)
            }
          },
          onFps: (val) => {
            if (mounted && val > 0) setFps(val)
          },
        })
        engineRef.current = engine
        window.__STYLIZED_LAB__ = engine
      } catch (err) {
        console.warn('StylizedLab WebGL 2 init failed:', err)
        handleLost()
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          boot()
        }
      },
      { rootMargin: '320px' }
    )
    observer.observe(el.parentElement)

    return () => {
      mounted = false
      el.removeEventListener('webglcontextlost', handleLost)
      observer.disconnect()
      if (window.__STYLIZED_LAB__ === engineRef.current) delete window.__STYLIZED_LAB__
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  // Sync scene selection
  useEffect(() => {
    if (!engineRef.current) return
    setSceneLoading(true)
    engineRef.current.selectScene(activeScene.id)
  }, [activeScene.id])

  // Sync all shader & transport uniforms
  useEffect(() => {
    engineRef.current?.updateState({
      styleIndex: styleIdx,
      passIndex: passIdx,
      split: passIdx === 0 && compareOn ? splitPos : 0,
      params: activeParams,
      isPlaying: playing,
      isAutoOrbit: autoOrbit,
      isSteppedFps: styleIdx === 3 && steppedFps,
    })
  }, [styleIdx, passIdx, compareOn, splitPos, activeParams, playing, autoOrbit, steppedFps, status])

  // Interactive A/B wipe drag on the live 3D canvas handle
  useEffect(() => {
    const onMove = (e) => {
      if (!draggingSplit.current || !stageRef.current) return
      const rect = stageRef.current.getBoundingClientRect()
      const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left
      setSplitPos(Math.min(0.92, Math.max(0.08, x / rect.width)))
    }
    const onUp = () => {
      draggingSplit.current = false
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  function updateSlider(key, val) {
    setParamsMap((prev) => ({
      ...prev,
      [activeStyle.id]: { ...prev[activeStyle.id], [key]: val },
    }))
  }

  function resetParams() {
    setParamsMap((prev) => ({
      ...prev,
      [activeStyle.id]: { ...activeStyle.defaults },
    }))
  }

  function handleExport2K() {
    const eng = engineRef.current
    if (!eng || exporting) return
    setExporting(true)
    requestAnimationFrame(() => {
      try {
        const dataUrl = eng.captureHighRes({
          width: 2560,
          height: 1440,
          split: passIdx === 0 && compareOn ? splitPos : 0,
          passMode: passIdx,
        })
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = `stylized-${activeStyle.id}-${activeScene.id}-${PASS_MODES[passIdx].id}-2K.png`
        link.click()
      } finally {
        setExporting(false)
      }
    })
  }

  const ready = status === 'ready'
  const showWipe = ready && passIdx === 0 && compareOn

  return (
    <div className={'ta-stylized-lab' + (standalone ? ' is-standalone' : '')}>
      <div className="ta-slab-bar">
        <div className="ta-slab-group">
          <span className="ta-slab-kicker">
            <Sparkles size={14} /> 渲染风格（4 套多 Pass 实时管线）
          </span>
          <Options
            label="选择风格化渲染管线"
            options={STYLES.map((s) => s.name)}
            value={styleIdx}
            onChange={(idx) => {
              setStyleIdx(idx)
              setPassIdx(0)
            }}
          />
        </div>
        <div className="ta-slab-group">
          <span className="ta-slab-kicker">
            <Layers size={14} /> Blender 5.0 原创 3D 场景
          </span>
          <Options
            label="选择 3D 展示场景"
            options={SCENES.map((s) => s.name)}
            value={sceneIdx}
            onChange={setSceneIdx}
          />
        </div>
      </div>

      <figure className="ta-slab-stage" ref={stageRef}>
        <canvas
          ref={canvasRef}
          aria-label={`${activeStyle.name} · ${activeScene.name} 实时 3D 风格化渲染，拖动可旋转视角，滚轮缩放`}
        />

        {(status === 'loading' || sceneLoading) && (
          <div className="ta-slab-loading" aria-live="polite">
            正在载入 Blender 5.0 场景 · {activeScene.name}…
          </div>
        )}

        {status === 'fallback' && (
          <div className="ta-slab-fallback">
            <p>当前浏览器未启用 WebGL 2 硬件加速。</p>
          </div>
        )}

        <div className="ta-slab-hud-top">
          <div className="ta-slab-pills">
            <span className="ta-slab-pill is-accent">{activeStyle.badge}</span>
            {ready && (
              <span className="ta-slab-pill is-mono">
                {fps} FPS · WebGL 2
              </span>
            )}
          </div>
          {ready && (
            <div className="ta-slab-actions">
              <button
                type="button"
                className={'ta-slab-chip' + (compareOn && passIdx === 0 ? ' is-on' : '')}
                onClick={() => {
                  if (passIdx !== 0) setPassIdx(0)
                  setCompareOn((v) => !v)
                }}
              >
                <MoveHorizontal size={15} />
                <span>{compareOn && passIdx === 0 ? '关闭对比' : 'A/B 分屏'}</span>
              </button>
              <button
                type="button"
                className="ta-round"
                aria-label={playing ? '暂停动画' : '播放动画'}
                title={playing ? '暂停动画' : '播放动画'}
                onClick={() => setPlaying((v) => !v)}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                className={'ta-round' + (autoOrbit ? ' is-active-btn' : '')}
                aria-label={autoOrbit ? '关闭自动环绕' : '开启自动环绕'}
                title={autoOrbit ? '关闭自动环绕' : '开启自动环绕'}
                onClick={() => setAutoOrbit((v) => !v)}
              >
                <Compass size={16} />
              </button>
              <button
                type="button"
                className="ta-round"
                aria-label="复位视角"
                title="复位视角"
                onClick={() => engineRef.current?.resetCamera()}
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="ta-slab-chip is-export"
                disabled={exporting}
                onClick={handleExport2K}
                title="直接以 2560×1440 分辨率渲染并下载当前画面"
              >
                <Camera size={15} />
                <span>{exporting ? '渲染中…' : '导出 2K'}</span>
              </button>
            </div>
          )}
        </div>

        {showWipe && (
          <>
            <span className="ta-slab-side-tag is-left">原始 PBR 光照</span>
            <span className="ta-slab-side-tag is-right">{activeStyle.name}</span>
            <div
              className="ta-slab-wipe"
              style={{ left: `${splitPos * 100}%` }}
              onPointerDown={(e) => {
                e.stopPropagation()
                draggingSplit.current = true
              }}
              role="slider"
              tabIndex={0}
              aria-label="拖动实时对比原始 3D 与风格化渲染"
              aria-valuemin={8}
              aria-valuemax={92}
              aria-valuenow={Math.round(splitPos * 100)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setSplitPos((p) => Math.max(0.08, p - 0.04))
                if (e.key === 'ArrowRight') setSplitPos((p) => Math.min(0.92, p + 0.04))
              }}
            >
              <div className="ta-slab-wipe-knob">
                <MoveHorizontal size={18} />
              </div>
            </div>
          </>
        )}

        {ready && (
          <div className="ta-slab-pass-dock">
            <span className="ta-slab-hint">拖动旋转 · 滚轮缩放</span>
            <div className="ta-slab-pass-pills">
              <Options
                label="切换渲染 Pass 诊断视图"
                options={PASS_MODES.map((m) => m.label)}
                value={passIdx}
                onChange={setPassIdx}
              />
            </div>
          </div>
        )}
      </figure>

      <div className="ta-slab-deck">
        <div className="ta-slab-meta" aria-live="polite">
          <div className="ta-slab-title-row">
            <h3>{activeStyle.name}</h3>
            <span lang="en">{activeStyle.en}</span>
          </div>
          <small>{activeStyle.tech}</small>
          <p>{activeStyle.summary}</p>
          <p className="ta-slab-scene-note">
            <strong>当前场景 · {activeScene.name}：</strong>
            {activeScene.caption}
          </p>
          {styleIdx === 3 && (
            <button
              type="button"
              className={'ta-slab-ontwos' + (steppedFps ? ' is-on' : '')}
              aria-pressed={steppedFps}
              onClick={() => setSteppedFps((v) => !v)}
            >
              <Film size={15} />
              <span>12 FPS 抽帧动效（On Twos）：{steppedFps ? '已开启' : '已关闭'}</span>
            </button>
          )}
        </div>

        <div className="ta-slab-controls">
          <div className="ta-slab-controls-head">
            <strong>实时 Shader 参数</strong>
            <button type="button" className="ta-text" onClick={resetParams}>
              <RotateCcw size={14} /> 复位参数
            </button>
          </div>
          <div className="ta-sliders">
            {activeStyle.sliders.map((s) => (
              <label key={s.key}>
                {s.label}
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  aria-label={s.label}
                  value={activeParams[s.key]}
                  onChange={(e) => updateSlider(s.key, e.target.valueAsNumber)}
                />
                <output>
                  {activeParams[s.key].toFixed(s.step >= 0.5 ? 1 : 2)}
                  {s.unit ? ' ' + s.unit : ''}
                </output>
              </label>
            ))}
          </div>
        </div>
      </div>

      <details className="ai-code ta-shader-code">
        <summary>
          {activeStyle.shaderQuestion} <Plus size={19} />
        </summary>
        <p>{activeStyle.shaderNote}</p>
        <code>{activeStyle.shaderFile}</code>
        <pre tabIndex={0}>{activeStyle.shaderCode}</pre>
      </details>
    </div>
  )
}
