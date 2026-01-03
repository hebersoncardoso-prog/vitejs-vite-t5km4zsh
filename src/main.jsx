import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Este comando procura o "root" que criámos no Passo 1 e liga o App
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)