import { ArrowLeft, Sparkles } from 'lucide-react'
import StylizedLab from './ta/StylizedLab'

const SINGLE = import.meta.env.VITE_SINGLE_FILE === '1'
const aigcHref = SINGLE ? '#/aigc' : './aigc.html'
const homeHref = SINGLE ? '#/' : './index.html'

export default function StylizedLabApp() {
  return (
    <div className="mira-shell ai-page ta-standalone-page">
      <header className="ta-standalone-header">
        <div className="ta-standalone-nav">
          <div className="ta-standalone-crumbs">
            <a href={aigcHref} className="ta-standalone-back">
              <ArrowLeft size={16} />
              <span>返回 一帧之间</span>
            </a>
            <span className="ta-standalone-sep">/</span>
            <a href={homeHref} className="ta-standalone-home">主页</a>
          </div>
          <div className="ta-standalone-tag">
            <Sparkles size={14} />
            <span>STANDALONE RENDER STUDIO · WEBGL 2 + BLENDER 5.0</span>
          </div>
        </div>
        <div className="ta-standalone-hero">
          <div className="ai-index">STYLIZED NPR STUDIO <i /> 独立风格化渲染实验室</div>
          <h1>Real-Time Stylized Rendering Lab</h1>
          <p>
            基于 WebGL 2 多 Pass 离屏渲染（HDR G-Buffer / View-Space Normal / Linear Depth / Structure Tensor）与 <strong>Blender 5.0 原创精雕场景</strong>构建的实时 NPR 着色器研究展厅——支持 360° 自由观察、实时 A/B 分屏、5 路管线 Pass 透视与 2K 无损 PNG 导出。
          </p>
        </div>
      </header>

      <main className="ta-standalone-main">
        <StylizedLab standalone />
      </main>

      <footer className="ta-standalone-footer">
        <span>© 2026 计铭一 · Standalone Stylized Rendering Lab · Blender 5.0 + Three.js WebGL 2</span>
        <a href={aigcHref}>返回技术美术作品集 →</a>
      </footer>
    </div>
  )
}
