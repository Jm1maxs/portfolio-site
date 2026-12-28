import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Pause, Play, RotateCcw, Plus } from 'lucide-react'
import { Chapter, Options } from './UI'
import { river } from './water'
import { studies } from '../aigcData'

const defaults = { flowSpeed: .18, pixelSize: .3, density: .035, foamWidth: .6 }
const params = [
  ['flowSpeed', '流速', 0, 1, .01, 'm/s'],
  ['pixelSize', '像素格', .05, .7, .05, 'm'],
  ['density', '闪光密度', 0, .2, .005, '%'],
  ['foamWidth', '泡沫宽度', 0, 2, .05, 'm'],
]

export default function WaterLab() {
  const canvas = useRef(null)
  const renderer = useRef(null)
  const [mode, setMode] = useState(0)
  const [values, setValues] = useState(defaults)
  const [state, setState] = useState('idle')
  const reduced = useReducedMotion()
  const [play, setPlay] = useState(!reduced)
  useEffect(() => {
    const el = canvas.current
    const fallback = () => { setState('fallback'); renderer.current?.dispose(); renderer.current = null }
    el.addEventListener('webglcontextlost', fallback)
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      try {
        renderer.current = river(el)
        setState('ready')
      } catch (error) { console.warn('River preview', error); fallback() }
    }, { rootMargin: '280px' })
    seen.observe(el.parentElement)
    return () => {
      el.removeEventListener('webglcontextlost', fallback)
      seen.disconnect()
      renderer.current?.dispose()
      renderer.current = null
    }
  }, [])
  useEffect(() => {
    renderer.current?.update(values, mode, play)
  }, [values, mode, play, state])
  const ready = state === 'ready'
  return (
    <section className="ai-wrap ai-section" id="shader">
      <Chapter num="04" tag="实时 Shader · AI 协同编写 · Godot / WebGL 2" title="程序化像素水面" />
      <div className="ai-split ta-water">
        <div>
          <figure>
            <canvas ref={canvas} aria-label="可调节的像素河面着色器演示" />
            {!ready && <img src={studies[0].image} loading="lazy" alt="Godot 石桥河面实机" />}
            {ready && <button className="ta-round" aria-label={play ? '暂停水面' : '播放水面'} onClick={() => setPlay(!play)}>{play ? <Pause size={18}/> : <Play size={18}/>}</button>}
          </figure>
          <div className="ai-row">
            {ready && <Options label="着色器图层" value={mode} onChange={setMode} options={['合成', '色块', '闪光与泡沫']} />}
            <small>{state === 'fallback' ? 'WebGL 2 不可用 · Godot 实机截图' : '网页演示 · 程序化场景'}</small>
          </div>
        </div>
        <div>
          <h3>跨网格的世界空间采样</h3>
          <p>21 块河道网格缺少连续 UV。我在世界空间对 XZ 坐标量化，叠加双层流动色块和步进闪光，消除网格接缝处的相位跳变。材质参数通过 Uniform 更新。</p>
          {ready && <div className="ta-sliders">
            {params.map(([key, label, min, max, step, unit]) =>
              <label key={key}>{label}
                <input type="range" min={min} max={max} step={step} aria-label={label} value={values[key]}
                  onChange={e => setValues({...values, [key]: e.target.valueAsNumber})} />
                <output>{unit === '%' ? (values[key]*100).toFixed(1) : values[key].toFixed(2)} {unit}</output>
              </label>)}
            <button className="ta-text" onClick={() => {setValues(defaults);setMode(0)}}><RotateCcw size={15}/> 恢复默认参数</button>
          </div>}
        </div>
      </div>
      <details className="ai-prompt ta-template">
        <summary>对照 Godot 实机与测试条件 <Plus size={17}/></summary>
        <div className="ai-split"><img loading="lazy" src={studies[0].image} alt="像素河面与桥洞实机效果" />
          <div><p>网页移植了世界坐标量化、双层流动色块、步进闪光与岸边泡沫。天空、建筑和倒影为演示单独绘制。</p>
          <p>项目默认将水面效果并入原有材质，关闭深度采样。在 RTX 4060 Laptop GPU 上用 1000 × 720 固定机位对比，Forward+ 的 Draw Calls 均为 110，Compatibility 均为 116。片元着色的 GPU 耗时仍需单独计时。</p>
          <code>voxel_rebirth_material.gd</code></div>
        </div>
      </details>
    </section>
  )
}