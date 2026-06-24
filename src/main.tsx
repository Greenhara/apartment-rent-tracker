import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Apply saved theme before first paint
const saved = localStorage.getItem('rent-tracker-theme')
if (saved === 'sage' || saved === 'minimal') {
  document.documentElement.dataset.theme = saved
} else {
  document.documentElement.dataset.theme = 'sage'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
