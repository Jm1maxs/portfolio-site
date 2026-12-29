import { useState, useEffect } from 'react'
import { ArrowDownToLine, Check, Copy, Plus, Sparkles } from 'lucide-react'
import { Chapter, Options } from './UI'
import { art } from '../aigcData'
import palette from '../media/palettes.json'
import models from '../media/references.png'
import edges from '../media/edges.png'
import icons from '../media/icons.png'
import pack from '../media/icon-workflow.zip?url'

const names = ['桃木棍', '铁镐', '弹弓', '火绳枪', '烟花筒', '鞭炮']
const steps = [
  ['模型渲染', '正交相机与离屏渲染', '在 Godot 独立视口里固定正交相机和主辅光。六件模型用相同光照渲染，便于比较大小、朝向和材质。这里取自项目的模型对照稿。'],
  ['轮廓提取', 'Canny 边缘与 Alpha 轮廓融合', '用 Python 和 OpenCV 分别提取亮度边缘与透明通道的外轮廓，再合并两张图。检查弹弓的两根弓臂是否分开，保留枪管的细线。下方的生成模板使用这六张控制图。'],
  ['批量试色', 'K-means 聚类与亮度映射', '我从长明灯插画中分离夜雾和灯火的色相，用 K-means 各提取八色。浏览器根据亮度分级映射六件道具，量化到 32 像素网格并补一圈暗边。切换色板，可以直接导出试色图集。'],
  ['项目成品', '背包图标的剪影识别度校验', '这是游戏实际使用的六张透明图标。对照上一步的试色稿，能看到火绳枪换成斜向构图，弹弓保留了白色弓臂。项目成品经过单独设计，试色工具用于比较方案。'],
]

const aigcPrompts = [
  {
    tab: '道具图标 · ComfyUI',
    meta: 'SDXL + ControlNet Canny · 768×768 · strength 0.8 · end_percent 0.85 · cfg 6.0',
    note: '将 ControlNet 结束步长设在 0.85，前 85% 锁死弹弓弓臂与火绳枪管轮廓，后 15% 留给模型补足像素笔触与琥珀高光；反向词集中剔除渐变背景与多余文字。',
    positive: `single inventory icon of a pale ivory Y-shaped slingshot with an indigo band, Chinese fantasy, crisp pixel art, strong silhouette, dark violet outline, amber highlights, centered, solid white background`,
    negative: `letters, text, watermark, hand, character, duplicate, cropped, shadow, gradients, background scenery`,
  },
  {
    tab: '体素古建 · 暮色光影',
    meta: '场景氛围色稿参考 · 3/4 俯视视角 · 三阶赛璐璐明暗锚定',
    note: '用明确的结构与色温分工（青灰飞檐 + 暖琥珀纸灯笼 + 退后冷雾远山）替代笼统的“国风唯美”，让生成稿直接对齐引擎里的三阶着色与空气透视。',
    positive: `stylized Chinese fantasy voxel architecture courtyard at dusk, double-eave timber hall and shadow-play pavilion, cel-shaded flat color blocks, warm amber paper lanterns casting soft bounce light on stone steps, cool indigo-teal atmospheric perspective over distant mountains, clean silhouette, oblique 3/4 game camera, crisp edges`,
    negative: `photorealistic, noisy PBR grunge, modern street lights, neon glow, depth-of-field blur, overexposed bloom, lens flare, cluttered text, watermark`,
  },
  {
    tab: '青瓷 UI · 手绘纸卡',
    meta: 'UI 材质与描边探索 · #8FB9A8 青瓷变宽描边 · 奶油底纸',
    note: '针对游戏界面高可读性需求，把高频纹理压在边缘描边上，主体面板锁定低噪点奶油米白底纸，防止 AI 生成花哨暗纹遮挡文字和物品格。',
    positive: `2D game UI card frame, hand-cut warm cream rice paper panel, variable-width celadon green ink outline (#8FB9A8), subtle organic wavy border, clean flat readable interior space, soft botanical corner accent, cozy Chinese folk craft aesthetic, orthographic front view, isolated on dark background`,
    negative: `text, numbers, icons, buttons, heavy 3D bevel, metallic gold border, dark grunge, drop shadow, perspective tilt, noisy pattern inside panel`,
  },
]

function recolor(image, colors) {
  const grid = document.createElement('canvas')
  grid.width = 192
  grid.height = 32
  const ctx = grid.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, grid.width, grid.height)
  const data = ctx.getImageData(0, 0, grid.width, grid.height)
  const src = data.data.slice()
  const size = grid.width * 4
  const opaque = i => src[i + 3] >= 72
  for (let i = 0; i < src.length; i += 4) {
    if (opaque(i)) {
      const luma = src[i] * .299 + src[i + 1] * .587 + src[i + 2] * .114
      data.data.set([...colors[Math.min(7, Math.floor(luma / 32))], 255], i)
    } else {
      const x = i / 4 % 32
      const border = opaque(i - size) || opaque(i + size) || (x > 0 && opaque(i - 4)) || (x < 31 && opaque(i + 4))
      data.data.set([18, 16, 33, border ? 255 : 0], i)
    }
  }
  ctx.putImageData(data, 0, 0)
  const output = document.createElement('canvas')
  output.width = 384
  output.height = 64
  const result = output.getContext('2d')
  result.imageSmoothingEnabled = false
  result.drawImage(grid, 0, 0, 384, 64)
  return output.toDataURL()
}

export default function IconLab() {
  const [stage, setStage] = useState(2)
  const [theme, setTheme] = useState(1)
  const [sheets, setSheets] = useState([])
  const [small, setSmall] = useState(false)
  const [promptPick, setPromptPick] = useState(0)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setSheets(palette.map(colors => recolor(img, colors)))
    img.src = models
    return () => { img.onload = null }
  }, [])
  const sheet = [models, edges, sheets[theme], icons][stage]
  const activePrompt = aigcPrompts[promptPick]

  function handleCopyPrompt() {
    const full = `Positive:\n${activePrompt.positive}\n\nNegative:\n${activePrompt.negative}\n\nParams: ${activePrompt.meta}`
    navigator.clipboard?.writeText(full).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }).catch(() => {})
  }

  return (
    <section className="ai-section ai-wrap" id="workflow">
      <Chapter num="06" tag="AIGC × 设计品控 · Python / OpenCV" title="道具图标批处理" />
      <div className="ai-row">
        <Options label="道具制作步骤" options={steps.map(step => step[0])} value={stage} onChange={setStage}/>
        <button className="ta-text" aria-pressed={small} onClick={() => setSmall(!small)}>{small ? '放大查看' : '检查 32 px 剪影'}</button>
      </div>
      <div className={'ta-tray ta-stage-' + stage + (small ? ' is-small' : '')}>
        {names.map((name, i) => (
          <figure key={name}>
            <div><span>{sheet && <img src={sheet} alt={name + ' · ' + steps[stage][0]} style={{ left: (-100 * i) + '%' }}/>}</span></div>
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>
      <div className="ai-insight ta-info">
        <div>
          <h3>{steps[stage][1]}</h3>
          {stage === 2 ? <div className="ta-palette">
            <img src={art.lantern} loading="lazy" alt="用于取色的长明灯插画"/>
            <div>
              <Options label="插画色板" value={theme} onChange={setTheme} options={['夜雾', '灯火']}/>
              <div className="ta-swatches">{palette[theme].map(rgb => <i key={rgb} style={{backgroundColor: 'rgb(' + rgb + ')'}}/>)}</div>
            </div>
          </div> : <small>{['Godot · 正交渲染', 'Canny · 768 × 768 控制图', '', 'RGBA · 64 × 64'][stage]}</small>}
        </div>
        <div aria-live="polite">
          <p>{steps[stage][2]}</p>
          {sheet && stage === 2 && <a className="ta-link" href={sheet} download={'icons-' + (theme ? 'amber' : 'mist') + '.png'}>导出试色图集 · PNG <ArrowDownToLine size={17}/></a>}
        </div>
      </div>
      <details className="ai-prompt ta-template ta-aigc-prompts">
        <summary>
          <span className="ta-prompt-summary-left">
            <Sparkles size={16} aria-hidden="true" />
            <span>展开查看 AIGC 视觉精修提示词与 ComfyUI 参数模板</span>
          </span>
          <Plus size={17} className="ta-prompt-plus" aria-hidden="true" />
        </summary>
        <div className="ta-prompt-panel is-standalone">
          <div className="ta-prompt-bar">
            <Options
              label="选择 AIGC 视觉提示词"
              options={aigcPrompts.map(p => p.tab)}
              value={promptPick}
              onChange={v => { setPromptPick(v); setCopied(false) }}
            />
            <button type="button" className="ta-prompt-copy" onClick={handleCopyPrompt}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? '已复制' : '复制整套提示词'}</span>
            </button>
          </div>
          <code className="ta-aigc-meta">{activePrompt.meta}</code>
          <p className="ta-prompt-note"><strong>控图思路：</strong>{activePrompt.note}</p>
          <div className="ta-aigc-pair">
            <div>
              <span className="ta-aigc-label is-pos">Positive Prompt</span>
              <pre className="ta-prompt-pre" tabIndex={0}>{activePrompt.positive}</pre>
            </div>
            <div>
              <span className="ta-aigc-label is-neg">Negative Prompt</span>
              <pre className="ta-prompt-pre is-neg" tabIndex={0}>{activePrompt.negative}</pre>
            </div>
          </div>
          <div className="ta-aigc-foot">
            <p>压缩包内附六张 768 × 768 Canny 控制图、六份 ComfyUI <code>/prompt</code> JSON 请求体与离线生成脚本（<code>scripts/icon-workflow.py</code>）；以上网页试色由浏览器实时映射，项目成品为游戏内精修资源。</p>
            <a className="ta-link" href={pack} download="icon-workflow.zip">下载 ComfyUI 实验包 · ZIP <ArrowDownToLine size={17}/></a>
          </div>
        </div>
      </details>
    </section>
  )
}
