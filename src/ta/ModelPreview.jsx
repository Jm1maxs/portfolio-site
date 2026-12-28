import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { art } from '../aigcData'
import { Options } from './UI'

export default function ModelPreview() {
  const [view, setView] = useState(0)
  const [mode, setMode] = useState(0)
  const [clip, setClip] = useState(2)
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(!reduced)
  const [state, setState] = useState('poster')
  const canvas = useRef(null)
  const control = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const live = state === 'ready' && view === 0
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEnabled(true); watcher.disconnect() }
    }, { rootMargin: '250px' })
    watcher.observe(canvas.current.parentElement)
    return () => watcher.disconnect()
  }, [])
  useEffect(() => {
    if (!enabled) return
    const request = new AbortController()
    const { signal } = request
    const el = canvas.current
    function fallback() {
      if (signal.aborted) return
      setState('fallback')
      setView(2)
      request.abort()
    }
    el.addEventListener('webglcontextlost', fallback, { signal })
    setState('loading')
    import('./keeper').then(module => {
      if (!signal.aborted) return module.startKeeper(el, signal)
    }).then(api => {
      if (signal.aborted) return
      control.current = api
      setState('ready')
    }).catch(error => {
      if (!signal.aborted) { console.warn('3D preview', error); fallback() }
    })
    return () => { request.abort(); control.current = null }
  }, [enabled])
  useEffect(() => {
    if (state === 'ready') control.current?.update({ mode, clip, playing: playing && live })
  }, [mode, clip, playing, live, state])
  const labels = ['实时 3D', '原始网格', '减面网格', '贴图预览']
  const offline = state === 'fallback'
  return (
    <div className="ta-model">
      <Options options={offline ? labels.slice(1) : labels} value={offline ? view - 1 : view}
        onChange={v => setView(v + Number(offline))} label="角色网格预览" />
      <figure className="ai-face">
        <canvas ref={canvas} tabIndex={live ? 0 : -1} aria-label="角色模型，拖动或方向键旋转，滚轮或加减键缩放" hidden={!live} />
        {!live && <img src={[art.textured, art.source, art.reduced, art.textured][view]} alt={'交互角色 · ' + labels[view]} loading="lazy" />}
        <figcaption>{live ? '拖动旋转 · 滚轮或双指缩放' : offline ? '3D 暂不可用 · 同机位预览' : view ? '同机位预览' : '正在载入 3D 预览…'}</figcaption>
        {live && <>
          <button onClick={() => control.current.reset()} className="ta-round ta-recenter" aria-label="复位相机"><RotateCcw size={17}/></button>
          <div className="ta-modes">
            <Options options={['材质', '线框', '骨骼']} label="模型显示" value={mode} onChange={setMode}/>
          </div>
        </>}
      </figure>
      <div className="ta-transport">
        {live ? <>
          <button className="ta-round" aria-label={playing ? '暂停动作' : '播放动作'} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={16}/> : <Play size={16}/>}
          </button>
          <label>动作
            <select value={clip} aria-label="选择角色动作" onChange={e => setClip(Number(e.target.value))}>
              <option value="2">待机 · 37.33 s</option><option value="1">跑步 · 1.04 s</option>
              <option value="3">购买成功 · 3.67 s</option><option value="0">前行 · 1.00 s</option>
            </select>
          </label>
        </> : <span>{offline ? '可切换原始网格、减面网格与材质图。' : '局部特写用于对比眼周与发梢的布线。'}</span>}
      </div>
    </div>
  )
}