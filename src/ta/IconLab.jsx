import { useState, useEffect } from 'react'
import { ArrowDownToLine, Plus } from 'lucide-react'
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
  useEffect(() => {
    const img = new Image()
    img.onload = () => setSheets(palette.map(colors => recolor(img, colors)))
    img.src = models
    return () => { img.onload = null }
  }, [])
  const sheet = [models, edges, sheets[theme], icons][stage]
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
      <details className="ai-prompt ta-template">
        <summary>扩展实验 · 用轮廓约束 ComfyUI 生成 <Plus size={17}/></summary>
        <p>固定种子、提示词和 SDXL 模型，分别用 0.5 和 0.8 两档 ControlNet 强度检验细长结构。压缩包内有六张边缘图、六份 API 请求模板和 Python 脚本。模板待本地模型推理验证，以上试色图由网页程序生成。</p>
        <a className="ta-link" href={pack} download="icon-workflow.zip">下载 ComfyUI 实验包 · ZIP <ArrowDownToLine size={17}/></a>
      </details>
    </section>
  )
}