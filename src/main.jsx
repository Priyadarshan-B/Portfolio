import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { guardOk } from './lib/guard'

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-motion')
}

if (guardOk()) createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
