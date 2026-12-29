import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/mira.css'
import './styles/aigc.css'
import './styles/technical.css'
import StylizedLabApp from './StylizedLabApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StylizedLabApp />
  </StrictMode>
)
