import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar    from './components/Navbar'
import POS       from './pages/POS'
import Orders    from './pages/Orders'
import Inventory from './pages/Inventory'
import Login     from './pages/Login'
import { useThemeStore } from './store/themeStore'
import { useAuthStore }  from './store/authStore'
import { useCartStore }  from './store/cartStore'

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated() ? children : <Navigate to="/login" replace />
}

export default function App() {
  const init        = useThemeStore(s => s.init)
  const syncTaxRate = useCartStore(s => s.syncTaxRate)
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    init()
    syncTaxRate()   // Sync admin-set tax rate on load

    const onOnline  = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online',  onOnline)
    window.addEventListener('offline', onOffline)

    // If Admin changes tax rate, update cart store immediately
    const onStorage = (e) => {
      if (e.key === 'nexus_pos_taxrate') syncTaxRate()
    }
    window.addEventListener('storage', onStorage)

    return () => {
      window.removeEventListener('online',  onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('storage', onStorage)
    }
  }, [init, syncTaxRate])

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <>
              <Navbar online={online} />
              <Routes>
                <Route path="/"          element={<POS />}       />
                <Route path="/orders"    element={<Orders />}    />
                <Route path="/inventory" element={<Inventory />} />
              </Routes>
            </>
          </ProtectedRoute>
        } />
      </Routes>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--color-panel)', color: 'var(--color-text)',
            border: '1px solid var(--color-border)', fontFamily: 'DM Sans, sans-serif', fontSize: '13px',
          },
          success: { iconTheme: { primary: '#4ade80', secondary: '#14141f' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#14141f' } },
        }}
      />
    </div>
  )
}
