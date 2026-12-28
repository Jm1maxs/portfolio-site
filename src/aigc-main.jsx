import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/mira.css'
import './styles/aigc.css'
import AigcPortfolioApp from './AigcPortfolioApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AigcPortfolioApp />
  </StrictMode>
)
