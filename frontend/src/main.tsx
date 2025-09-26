import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { CSRF_URL } from './constants'

async function bootstrap() {
  try {
    // Fetch CSRF cookie for POSTs
    await fetch(CSRF_URL, { credentials: 'include' });
  } catch (e) {
    // noop in dev
  }
}

bootstrap();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
