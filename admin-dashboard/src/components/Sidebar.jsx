import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BarChart3, Package, Users, Store,
  Settings, ChevronRight, Zap, Bell, LogOut, TrendingUp, ExternalLink,
} from 'lucide-react'
import { SUMMARY_STATS } from '../data/dummyData'
import { bridgeReadOrders } from '../shared/posDataBridge'

const NAV = [
  { path: '/',          icon: LayoutDashboard, label: 'Dashboard'  },
  { path: '/analytics', icon: BarChart3,       label: 'Analytics'  },
  { path: '/inventory', icon: Package,         label: 'Inventory'  },
  { path: '/employees', icon: Users,           label: 'Employees'  },
  { path: '/stores',    icon: Store,           label: 'Stores'     },
  { path: '/pricing',   icon: TrendingUp,      label: 'Pricing'    },
  { path: '/settings',  icon: Settings,        label: 'Settings'   },
]

export default function Sidebar() {
  const { pathname } = useLocation()
  const navigate     = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  const liveOrderCount = bridgeReadOrders().length
  const adminUser      = (() => {
    try { return JSON.parse(localStorage.getItem('admin-user')) } catch { return null }
  })()

  const handleLogout = () => {
    localStorage.removeItem('admin-token')
    localStorage.removeItem('admin-user')
    navigate('/login')
  }

  return (
    <aside className={`flex flex-col border-r transition-all duration-300 ${collapsed ? 'w-16' : 'w-56'}`}
      style={{ background: '#111118', borderColor: '#2a2a38', minHeight: '100vh', flexShrink: 0 }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b" style={{ borderColor: '#2a2a38' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}>
          <Zap size={14} className="text-black" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-display font-bold text-sm text-text leading-none">NexusPOS</p>
            <p className="text-xs mt-0.5" style={{ color: '#555570' }}>Admin Panel</p>
          </div>
        )}
        <button onClick={() => setCollapsed(c => !c)}
          className="ml-auto rounded-md p-1 transition-colors hover:bg-float"
          style={{ color: '#555570' }}>
          <ChevronRight size={14} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV.map(({ path, icon: Icon, label }) => {
          const active = pathname === path
          return (
            <button key={path} onClick={() => navigate(path)}
              className={`nav-item w-full text-left ${active ? 'active' : 'text-soft'} ${collapsed ? 'justify-center px-0' : ''}`}>
              <Icon size={16} className={active ? 'text-gold' : ''} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && active && <ChevronRight size={12} className="ml-auto text-gold opacity-60" />}
            </button>
          )
        })}
      </nav>

      {/* Open POS Terminal link */}
      {!collapsed && (
        <div className="mx-3 mb-2">
          <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all"
            style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', color: '#c084fc' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.14)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(124,58,237,0.08)'}>
            <ExternalLink size={12} />
            <span>Open POS Terminal</span>
            {liveOrderCount > 0 && (
              <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full font-mono"
                style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>
                {liveOrderCount}
              </span>
            )}
          </a>
        </div>
      )}

      {/* Low stock alert */}
      {!collapsed && (
        <div className="mx-3 mb-3 px-3 py-2.5 rounded-xl"
          style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)' }}>
          <div className="flex items-center gap-2">
            <Bell size={13} className="text-coral flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-coral">{SUMMARY_STATS.lowStockItems.value} Low Stock</p>
              <p className="text-xs" style={{ color: '#555570' }}>Check Inventory</p>
            </div>
          </div>
        </div>
      )}

      {/* User tag + logout */}
      <div className="px-3 pb-4 border-t pt-3" style={{ borderColor: '#2a2a38' }}>
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm text-black flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}>
            {adminUser?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-text truncate">{adminUser?.name || 'Admin'}</p>
              <p className="text-xs capitalize" style={{ color: '#555570' }}>{adminUser?.role || 'administrator'}</p>
            </div>
          )}
          {!collapsed && (
            <button onClick={handleLogout}
              className="p-1 rounded hover:bg-float transition-colors"
              style={{ color: '#555570' }}
              title="Logout">
              <LogOut size={13} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
