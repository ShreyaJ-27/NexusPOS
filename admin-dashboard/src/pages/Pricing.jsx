import React, { useState, useMemo, useEffect } from 'react'
import { Search, Save, RotateCcw, TrendingUp, TrendingDown, CheckCircle, Tag, Loader2 } from 'lucide-react'
import { getProducts, bulkUpdatePrices } from '../services/api'
import { bridgeWritePrices } from '../shared/posDataBridge'
import { INVENTORY } from '../data/dummyData'

export default function Pricing() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [search, setSearch]     = useState('')
  const [bulkPct, setBulkPct]   = useState('')
  const [category, setCategory] = useState('All')

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res  = await getProducts({ limit: 200 })
      const data = (res.data.products || []).map(p => ({ ...p, newPrice: p.price, dirty: false }))
      setProducts(data)
    } catch {
      setProducts(INVENTORY.map(p => ({ ...p, newPrice: p.price, dirty: false })))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))]
  const dirtyCount = products.filter(p => p.dirty).length

  const filtered = useMemo(() =>
    products.filter(p =>
      (category === 'All' || p.category === category) &&
      (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()))
    ), [products, search, category])

  const updatePrice = (id, val) => {
    const num = parseFloat(val)
    setProducts(prev => prev.map(p =>
      p._id === id ? { ...p, newPrice: isNaN(num) ? p.newPrice : num, dirty: !isNaN(num) && num !== p.price } : p
    ))
    setSaved(false)
  }

  const revertOne = (id) =>
    setProducts(prev => prev.map(p => p._id === id ? { ...p, newPrice: p.price, dirty: false } : p))

  const revertAll = () => {
    setProducts(prev => prev.map(p => ({ ...p, newPrice: p.price, dirty: false })))
    setSaved(false)
  }

  const applyBulk = () => {
    const pct = parseFloat(bulkPct)
    if (isNaN(pct)) return
    setProducts(prev => prev.map(p => {
      if (category !== 'All' && p.category !== category) return p
      const newP = Math.round(p.price * (1 + pct / 100))
      return { ...p, newPrice: newP, dirty: newP !== p.price }
    }))
    setBulkPct('')
    setSaved(false)
  }

  const saveAll = async () => {
    const dirty = products.filter(p => p.dirty)
    if (!dirty.length) return
    setSaving(true)
    try {
      // 1. Push to real backend DB
      await bulkUpdatePrices(dirty.map(p => ({ _id: p._id, price: p.newPrice })))
    } catch {
      // Offline — skip DB update, still update bridge so POS sees changes
    }
    // 2. Push to localStorage bridge → POS product prices update immediately
    const overrides = {}
    dirty.forEach(p => { overrides[p.sku] = p.newPrice })
    bridgeWritePrices(overrides)

    // 3. Commit locally
    setProducts(prev => prev.map(p => ({ ...p, price: p.dirty ? p.newPrice : p.price, dirty: false })))
    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const totalImpact = products.reduce((s, p) => s + (p.newPrice - p.price) * (p.stock || 0), 0)

  return (
    <div className="p-6 space-y-5 page-enter overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-base text-text">Price Management</h2>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>
            {dirtyCount > 0 ? `${dirtyCount} unsaved change${dirtyCount > 1 ? 's' : ''}` : 'All prices saved'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {dirtyCount > 0 && (
            <button onClick={revertAll} className="btn-ghost flex items-center gap-1.5 text-xs h-8 px-3">
              <RotateCcw size={12} /> Revert All
            </button>
          )}
          <button onClick={saveAll} disabled={dirtyCount === 0 || saving}
            className={`btn-gold flex items-center gap-1.5 text-xs h-8 px-4 rounded-lg transition-all ${dirtyCount === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}>
            {saving ? <><Loader2 size={12} className="animate-spin" /> Saving...</>
              : saved ? <><CheckCircle size={13} /> Saved!</>
              : <><Save size={13} /> Save {dirtyCount > 0 ? `(${dirtyCount})` : ''}</>}
          </button>
        </div>
      </div>

      {dirtyCount > 0 && (
        <div className="rounded-xl px-4 py-3 flex items-center gap-3 animate-fade-up"
          style={{ background: totalImpact >= 0 ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)', border: `1px solid ${totalImpact >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}` }}>
          {totalImpact >= 0 ? <TrendingUp size={16} className="text-jade" /> : <TrendingDown size={16} className="text-coral" />}
          <p className="text-xs font-semibold" style={{ color: totalImpact >= 0 ? '#10b981' : '#f43f5e' }}>
            Estimated inventory value impact: {totalImpact >= 0 ? '+' : ''}₹{Math.abs(totalImpact).toLocaleString('en-IN')}
          </p>
          <p className="text-xs ml-1" style={{ color: '#555570' }}>· Saves to DB + updates POS terminal in real time</p>
        </div>
      )}

      <div className="card p-4 flex flex-wrap items-center gap-3">
        <Tag size={14} className="text-gold flex-shrink-0" />
        <span className="text-xs font-medium text-text">Bulk adjust</span>
        <select value={category} onChange={e => setCategory(e.target.value)} className="input w-36 h-8 text-xs">
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <span className="text-xs" style={{ color: '#555570' }}>by</span>
        <input type="number" value={bulkPct} onChange={e => setBulkPct(e.target.value)}
          placeholder="±%" className="input w-20 h-8 text-xs text-center" />
        <button onClick={applyBulk} className="btn-gold text-xs h-8 px-3 rounded-lg">Apply</button>
        <div className="ml-auto relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#555570' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search product..." className="input pl-8 h-8 text-xs w-44" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3" style={{ color: '#555570' }}>
          <Loader2 size={20} className="animate-spin text-gold" /><span className="text-sm">Loading products...</span>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: '#111118', borderBottom: '1px solid #2a2a38' }}>
                {['Product','SKU','Category','Current Price','New Price','Change',''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#555570' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => {
                const delta    = product.newPrice - product.price
                const deltaPct = ((delta / product.price) * 100).toFixed(1)
                return (
                  <tr key={product._id}
                    className={`border-b transition-colors hover:bg-float/50 ${product.dirty ? 'bg-gold/5' : ''}`}
                    style={{ borderColor: '#1f1f28', borderLeftWidth: product.dirty ? 2 : 0, borderLeftColor: '#d97706' }}>
                    <td className="px-4 py-3"><p className="text-xs font-medium text-text">{product.name}</p></td>
                    <td className="px-4 py-3"><span className="text-xs font-mono" style={{ color: '#555570' }}>{product.sku}</span></td>
                    <td className="px-4 py-3"><span className="badge bg-float text-soft">{product.category}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-mono font-semibold text-text">₹{product.price}</span></td>
                    <td className="px-4 py-3">
                      <div className="relative w-24">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#555570' }}>₹</span>
                        <input type="number" min="0" step="0.5" value={product.newPrice}
                          onChange={e => updatePrice(product._id, e.target.value)}
                          className={`input pl-6 h-8 text-xs w-full font-mono ${product.dirty ? 'border-gold/50' : ''}`} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {product.dirty
                        ? <span className={`text-xs font-mono font-bold ${delta >= 0 ? 'text-jade' : 'text-coral'}`}>
                            {delta >= 0 ? '+' : ''}₹{delta.toFixed(2)} ({deltaPct}%)
                          </span>
                        : <span className="text-xs" style={{ color: '#3a3a55' }}>—</span>}
                    </td>
                    <td className="px-4 py-3">
                      {product.dirty && (
                        <button onClick={() => revertOne(product._id)}
                          className="w-6 h-6 rounded flex items-center justify-center text-xs transition-colors hover:text-coral"
                          style={{ color: '#555570' }}>
                          <RotateCcw size={11} />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
