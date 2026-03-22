import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar    from './components/Sidebar'
import Topbar     from './components/Topbar'
import Dashboard  from './pages/Dashboard'
import Analytics  from './pages/Analytics'
import Inventory  from './pages/Inventory'
import Employees  from './pages/Employees'
import Stores     from './pages/Stores'
import Pricing    from './pages/Pricing'
import Settings   from './pages/Settings'
import Login      from './pages/Login'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('admin-token')
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={
        <ProtectedRoute>
          <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0a0a0f' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Topbar />
              <main style={{ flex: 1, overflowY: 'auto' }}>
                <Routes>
                  <Route path="/"          element={<Dashboard />}  />
                  <Route path="/analytics" element={<Analytics />}  />
                  <Route path="/inventory" element={<Inventory />}  />
                  <Route path="/employees" element={<Employees />}  />
                  <Route path="/stores"    element={<Stores />}     />
                  <Route path="/pricing"   element={<Pricing />}    />
                  <Route path="/settings"  element={<Settings />}   />
                </Routes>
              </main>
            </div>
          </div>
        </ProtectedRoute>
      } />
    </Routes>
  )
}
