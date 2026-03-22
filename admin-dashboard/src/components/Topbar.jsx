import React, { useState } from 'react'
import { Search, Bell, RefreshCw } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/':          { title: 'Dashboard',  sub: 'Overview of your retail operations'   },
  '/analytics': { title: 'Analytics',  sub: 'Sales trends and revenue insights'    },
  '/inventory': { title: 'Inventory',  sub: 'Stock levels and product catalog'      },
  '/employees': { title: 'Employees',  sub: 'Team management and access control'    },
  '/stores':    { title: 'Stores',     sub: 'Multi-location performance'            },
  '/pricing':   { title: 'Pricing',    sub: 'Update product prices and discounts'   },
  '/settings':  { title: 'Settings',   sub: 'System configuration'                  },
}

// Custom event so child pages can subscribe and refresh their data
export const triggerRefresh = () =>
  window.dispatchEvent(new CustomEvent('admin-refresh'))

export const useAdminRefresh = (callback) => {
  React.useEffect(() => {
    window.addEventListener('admin-refresh', callback)
    return () => window.removeEventListener('admin-refresh', callback)
  }, [callback])
}

export default function Topbar() {
  const { pathname } = useLocation()
  const info = PAGE_TITLES[pathname] || { title: 'Admin', sub: '' }
  const [spinning, setSpinning] = useState(false)

  const now     = new Date()
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  const handleRefresh = () => {
    setSpinning(true)
    triggerRefresh()
    setTimeout(() => setSpinning(false), 1000)
  }

  return (
    <header className="flex items-center justify-between px-6 py-3.5 border-b flex-shrink-0"
      style={{ background: '#111118', borderColor: '#2a2a38' }}>
      <div>
        <h1 className="font-display font-bold text-lg leading-tight text-text">{info.title}</h1>
        <p className="text-xs mt-0.5" style={{ color: '#555570' }}>{info.sub}</p>
      </div>

      <div className="flex items-center gap-3">
        <p className="text-xs font-mono hidden md:block" style={{ color: '#555570' }}>{dateStr}</p>

        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#555570' }} />
          <input placeholder="Search..." className="input pl-8 w-40 h-8 text-xs" readOnly
            onFocus={e => e.target.removeAttribute('readonly')} />
        </div>

        <button onClick={handleRefresh}
          className="w-8 h-8 rounded-lg flex items-center justify-center border transition-all hover:border-gold/40 hover:text-gold"
          style={{ borderColor: '#2a2a38', color: '#555570', background: '#18181f' }}
          title="Refresh all data">
          <RefreshCw size={13} className={spinning ? 'animate-spin' : ''} />
        </button>

        <button className="relative w-8 h-8 rounded-lg flex items-center justify-center border transition-all hover:border-coral/40"
          style={{ borderColor: '#2a2a38', color: '#555570', background: '#18181f' }}>
          <Bell size={13} />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-coral" />
        </button>
      </div>
    </header>
  )
}
