import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store.js'
import { KeycloakProvider } from './context/KeycloakProvider.jsx'
import './index.css'
import './App-responsive.css'
import './i18n/index.js'
import App from './App.jsx'

// Initialize theme from localStorage
document.documentElement.setAttribute('data-theme', localStorage.getItem('theme') || 'light')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <KeycloakProvider>
        <App />
      </KeycloakProvider>
    </Provider>
  </StrictMode>,
)
