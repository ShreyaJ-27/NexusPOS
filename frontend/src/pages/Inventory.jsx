import React, { useState, useEffect } from 'react'
import { Package, AlertTriangle, Search, ArrowUpDown, Loader2, RefreshCw } from 'lucide-react'
import { getProducts, getLowStock, MOCK_PRODUCTS } from '../services/api'
import { useCartStore } from '../store/cartStore'

export default function Inventory() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [sortBy, setSortBy]     = useState('name')
  const addItem = useCartStore(s => s.addItem)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res  = await getProducts({ limit: 200 })
      setProducts(res.data.products || [])
    } catch {
      setProducts(MOCK_PRODUCTS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const filtered = products
    .filter(p => !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'name')  return a.name.localeCompare(b.name)
      if (sortBy === 'price') return a.price - b.price
      if (sortBy === 'stock') return a.stock - b.stock
      return 0
    })

  const lowStockCount = products.filter(p => p.stock > 0 && p.stock < 10).length
  const outOfStock    = products.filter(p => p.stock === 0).length

  return (
    <div className="h-[calc(100vh-56px)] overflow-y-auto page-enter">
      <div className="max-w-5xl mx-auto px-5 py-6">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="font-display font-bold text-xl" style={{ color: 'var(--color-text)' }}>Inventory</h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
              {products.length} products · synced from database
            </p>
          </div>
          <div className="flex items-center gap-2">
            {lowStockCount > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-accent-amber"
                style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)' }}>
                <AlertTriangle size={12} />{lowStockCount} Low Stock
              </div>
            )}
            {outOfStock > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-accent-red"
                style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}>
                {outOfStock} Out of Stock
              </div>
            )}
            <button onClick={fetchProducts}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-all hover:border-purple-dim/50"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)', background: 'var(--color-panel)' }}>
              <RefreshCw size={11} /> Refresh
            </button>
          </div>
        </div>

        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-muted)' }} />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products..." className="input-field pl-9 text-sm" />
          </div>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="input-field w-36 text-sm cursor-pointer">
            <option value="name">Sort: Name</option>
            <option value="price">Sort: Price</option>
            <option value="stock">Sort: Stock</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--color-muted)' }}>
            <Loader2 size={20} className="animate-spin" /><span className="text-sm">Loading inventory...</span>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--color-border)', background: 'var(--color-panel)' }}>
                  {['Product','SKU','Category','Price','Stock','Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--color-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(product => {
                  const stockStatus = product.stock === 0 ? 'out' : product.stock < 10 ? 'low' : 'ok'
                  const stockColor  = { out: 'text-accent-red', low: 'text-accent-amber', ok: 'text-accent-green' }[stockStatus]
                  const barColor    = { out: 'bg-accent-red',   low: 'bg-accent-amber',   ok: 'bg-accent-green'  }[stockStatus]
                  return (
                    <tr key={product._id}
                      className="border-b transition-colors hover:bg-purple-faint/20"
                      style={{ borderColor: 'var(--color-border)' }}>
                      <td className="px-4 py-3 font-medium text-xs" style={{ color: 'var(--color-text)' }}>{product.name}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--color-muted)' }}>{product.sku}</td>
                      <td className="px-4 py-3">
                        <span className="tag bg-purple-faint text-purple-bright">{product.category}</span>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-xs" style={{ color: 'var(--color-text)' }}>₹{product.price}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                            <div className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.min(100, (product.stock / 200) * 100)}%` }} />
                          </div>
                          <span className={`text-xs font-mono font-bold ${stockColor}`}>{product.stock}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => addItem(product)}
                          className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all border hover:border-purple-dim/50 hover:text-purple-bright"
                          style={{ background: 'var(--color-panel)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
                          + Add to Cart
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="flex items-center justify-center py-10" style={{ color: 'var(--color-muted)' }}>
                <p className="text-sm">No products match your search</p>
              </div>
            )}
          </div>
        )}
        <p className="text-xs mt-3 text-center" style={{ color: 'var(--color-muted)' }}>
          {filtered.length} of {products.length} products shown
        </p>
      </div>
    </div>
  )
}
