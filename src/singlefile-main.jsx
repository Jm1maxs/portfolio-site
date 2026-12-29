import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/mira.css'
import MiraPortfolio from './components/mira/MiraPortfolio.jsx'
import './styles/aigc.css'
import AigcPortfolioApp from './AigcPortfolioApp.jsx'
import GameExperienceApp from './GameExperienceApp.jsx'
import StylizedLabApp from './StylizedLabApp.jsx'

function SingleFileRouter() {
  const [hash, setHash] = useState(() => window.location.hash || '')

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const aigc = hash === '#/aigc' || hash.startsWith('#/aigc/')
  const lab = hash === '#/stylized-lab'
  useEffect(() => {
    const id = aigc ? hash.split('/')[2] : hash.slice(1)
    const target = id && document.getElementById(id)
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = '计铭一 · ' + (lab ? 'Stylized Render Lab' : aigc ? '一帧之间' : hash === '#/playlog' ? '游戏经历' : '游戏系统策划作品集')
  }, [hash, aigc, lab])

  if (lab) return <StylizedLabApp />
  if (aigc) return <AigcPortfolioApp />
  if (hash === '#/playlog') {
    return <GameExperienceApp />
  }
  return <MiraPortfolio />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SingleFileRouter />
  </StrictMode>
)
