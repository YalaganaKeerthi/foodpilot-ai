
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartProvider.jsx'
import { SettingsProvider } from './context/SettingsProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
  	<SettingsProvider>
  	  <CartProvider>
  	    <App />
  	  </CartProvider>
  	</SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
