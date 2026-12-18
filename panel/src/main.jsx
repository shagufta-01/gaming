import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App.jsx'
import { store } from './app/store.js'
import { Provider } from 'react-redux'
import './index.css'
import '../public/css/responsive.css'
import { Toaster } from 'react-hot-toast';
import { HashRouter } from 'react-router-dom'
import socket from './app/socket.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <Provider store={store}>
        <Toaster />
        <App socket={socket}/>
      </Provider>
    </HashRouter>
  </React.StrictMode>,
)
