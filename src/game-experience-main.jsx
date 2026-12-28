import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/mira.css'
import GameExperienceApp from './GameExperienceApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GameExperienceApp />
  </StrictMode>
)
