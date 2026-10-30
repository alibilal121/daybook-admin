import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import App from './App'
import { LocaleProvider } from './contexts/LocaleContext'
import './index.css'
import '@fontsource-variable/lexend'
import 'react-toastify/dist/ReactToastify.css'
import './admin-theme.css'
import './admin-polish.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LocaleProvider>
      <HashRouter>
        <App />
        <ToastContainer position="top-right" autoClose={3000} />
      </HashRouter>
    </LocaleProvider>
  </React.StrictMode>
)
