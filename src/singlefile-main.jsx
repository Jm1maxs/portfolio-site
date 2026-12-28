import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/mira.css'
import MiraPortfolio from './components/mira/MiraPortfolio.jsx'
import GameExperienceApp from './GameExperienceApp.jsx'

function SingleFileRouter() {
  const [hash, setHash] = useState(() => window.location.hash || '')

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash || ''
      setHash(next)
      if (next === '#/playlog') {
        document.body.style.overflow = ''
        window.scrollTo({ top: 0, behavior: 'instant' })
      } else if (next === '#/' || next === '' || next === '#top') {
        document.body.style.overflow = ''
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else if (next.startsWith('#') && !next.startsWith('#/')) {
        const id = next.slice(1)
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
          })
        })
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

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
