import React from 'react'
import './styles.css'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { BagProvider } from './store/BagContext.jsx'
import App from './App.jsx'
createRoot(document.getElementById('root')).render(
  <BrowserRouter><BagProvider><App /></BagProvider></BrowserRouter>)
