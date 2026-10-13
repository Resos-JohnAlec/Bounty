import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter> {/* BrowserRouter uses the browser's URL and History API to manage navigation.
                      Wrapping App makes routingfunctionality available to components beneath it. */}.
      <App />
    </BrowserRouter>
  </StrictMode>,
)