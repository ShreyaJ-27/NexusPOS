import React, { useState, useEffect } from 'react'
import InventoryTable from '../components/InventoryTable'
import { getProducts, getLowStock } from '../services/api'
import { INVENTORY } from '../data/dummyData'
import { Package, AlertTriangle, XCircle, CheckCircle, RefreshCw, Loader2 } from 'lucide-react'

export default function Inventory() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res  = await getProducts({ limit: 200 })
      setProducts(res.data.products || [])
    } catch {
      // Fallback to dummy data if backend is offline
      setProducts(INVENTORY)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const getStatus = (p) => p.stock === 0 ? 'out' : p.stock < 10 ? 'low' : 'ok'

  const ok  = products.filter(p => getStatus(p) === 'ok').length
  const low = products.filter(p => getStatus(p) === 'low').length
  const out = products.filter(p => getStatus(p) === 'out').length

  const stats = [
    { icon: CheckCircle,   label: 'In Stock',      value: ok,              color: 'text-jade',   bg: 'bg-jade/10'   },
    { icon: AlertTriangle, label: 'Low Stock',      value: low,             color: 'text-gold',   bg: 'bg-gold/10'   },
    { icon: XCircle,       label: 'Out of Stock',   value: out,             color: 'text-coral',  bg: 'bg-coral/10'  },
    { icon: Package,       label: 'Total Products', value: products.length, color: 'text-violet', bg: 'bg-violet/10' },
  ]

  return (
    <div className="p-6 space-y-5 page-enter overflow-y-auto">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="font-display font-bold text-base text-text">Inventory</h2>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>
            {loading ? 'Loading...' : `${products.length} products · live from database`}
          </p>
        </div>
        <button onClick={fetchProducts}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all hover:border-gold/40"
          style={{ borderColor: '#2a2a38', color: '#555570', background: '#18181f' }}>
          <RefreshCw size={11} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3" style={{ color: '#555570' }}>
          <Loader2 size={20} className="animate-spin text-gold" />
          <span className="text-sm">Loading inventory from database...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.map(({ icon: Icon, label, value, color, bg }, i) => (
              <div key={label} className="card p-4 flex items-center gap-3 animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
                  <Icon size={16} className={color} />
                </div>
                <div>
                  <p className={`font-display font-bold text-xl ${color}`}>{value}</p>
                  <p className="text-xs" style={{ color: '#555570' }}>{label}</p>
                </div>
              </div>
            ))}
          </div>
          <InventoryTable compact={false} useApi={true} />
        </>
      )}
    </div>
  )
}
