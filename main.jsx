import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { SystemProvider } from './context/SystemContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SystemProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SystemProvider>
  </StrictMode>,
)
