import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './query/queryClient'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import './i18n/config' // Initialize i18n

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      {(() => {
        const isProd = import.meta.env.PROD;
        const isAdminPath = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
        const UseRouter = isProd ? (isAdminPath ? BrowserRouter : MemoryRouter) : BrowserRouter;
        return (
          <UseRouter>
            <QueryClientProvider client={queryClient}>
              <App />
            </QueryClientProvider>
          </UseRouter>
        );
      })()}
    </HelmetProvider>
  </React.StrictMode>,
)
