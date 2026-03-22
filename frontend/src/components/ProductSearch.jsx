import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, ScanLine, Plus, Package, AlertTriangle, Loader2, WifiOff } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import { searchProducts, getProducts, getProductByBarcode, MOCK_PRODUCTS } from '../services/api'
import { bridgeReadPrices, bridgeSubscribe } from '../shared/posDataBridge'

const CATEGORY_COLORS = {
  Grocery:         'bg-accent-green/10 text-accent-green',
  'Home Care':     'bg-accent-cyan/10 text-accent-cyan',
  Dairy:           'bg-accent-amber/10 text-accent-amber',
  Snacks:          'bg-purple-bright/10 text-purple-bright',
  Beverages:       'bg-accent-cyan/10 text-accent-cyan',
  'Personal Care': 'bg-pink-400/10 text-pink-400',
  Bakery:          'bg-orange-400/10 text-orange-400',
}

const applyOverrides = (products, overrides) =>
  products.map(p => overrides[p.sku] !== undefined ? { ...p, price: overrides[p.sku] } : p)

export default function ProductSearch() {
  const [allProducts, setAllProducts] = useState([])
  const [results, setResults]         = useState([])
  const [query, setQuery]             = useState('')
  const [loading, setLoading]         = useState(true)
  const [offline, setOffline]         = useState(false)
  const [selectedCategory, setCategory] = useState('All')
  const [barcodeMode, setBarcodeMode] = useState(false)
  const [priceOverrides, setOverrides] = useState(() => bridgeReadPrices())
  const addItem     = useCartStore(s => s.addItem)
  const searchRef   = useRef(null)
  const debounceRef = useRef(null)

  // ── defined first so useEffect can reference them safely ──────────────────
  const loadProducts = async () => {
    setLoading(true)
    try {
      const res  = await getProducts({ limit: 100 })
      const data = res.data.products || []
      setAllProducts(data)
      setResults(applyOverrides(data, bridgeReadPrices()))
      setOffline(false)
    } catch {
      setAllProducts(MOCK_PRODUCTS)
      setResults(MOCK_PRODUCTS)
      setOffline(true)
    } finally {
      setLoading(false)
    }
  }

  const doFilter = useCallback((q, cat, products, overrides) => {
    let res = applyOverrides(products, overrides)
    if (q.trim()) {
      const lower = q.toLowerCase()
      res = res.filter(p =>
        p.name.toLowerCase().includes(lower) ||
        p.sku.toLowerCase().includes(lower)  ||
        (p.category || '').toLowerCase().includes(lower)
      )
    }
    if (cat !== 'All') res = res.filter(p => p.category === cat)
    setResults(res)
  }, [])

  // ── effects ───────────────────────────────────────────────────────────────
  useEffect(() => { loadProducts() }, [])

  // Admin price overrides via bridge
  useEffect(() => {
    const unsub = bridgeSubscribe(key => {
      if (key === 'nexus_pos_prices') setOverrides(bridgeReadPrices())
    })
    return unsub
  }, [])

  // Debounced search
  useEffect(() => {
    clearTimeout(debounceRef.current)
    if (!query.trim()) {
      doFilter('', selectedCategory, allProducts, priceOverrides)
      return
    }
    debounceRef.current = setTimeout(async () => {
      if (offline) { doFilter(query, selectedCategory, allProducts, priceOverrides); return }
      try {
        const res      = await searchProducts(query)
        const data     = res.data.products || []
        const filtered = selectedCategory === 'All' ? data : data.filter(p => p.category === selectedCategory)
        setResults(applyOverrides(filtered, priceOverrides))
      } catch {
        doFilter(query, selectedCategory, allProducts, priceOverrides)
      }
    }, 300)
  }, [query, selectedCategory, allProducts, priceOverrides, offline, doFilter])

  // Re-filter on category / override change
  useEffect(() => {
    doFilter(query, selectedCategory, allProducts, priceOverrides)
  }, [selectedCategory, priceOverrides])

  // F2 → focus search
  useEffect(() => {
    const h = e => { if (e.key === 'F2') { e.preventDefault(); searchRef.current?.focus() } }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const handleBarcodeScan = async (e) => {
    if (e.key !== 'Enter' || !barcodeMode || !query) return
    try {
      const res = await getProductByBarcode(query)
      const p   = res.data
      addItem(priceOverrides[p.sku] !== undefined ? { ...p, price: priceOverrides[p.sku] } : p)
      setQuery('')
    } catch {
      const found = allProducts.find(p => p.sku === query || p.barcode === query)
      found ? addItem(found) : alert(`SKU/Barcode "${query}" not found`)
      setQuery('')
    }
  }

  const categories = ['All', ...new Set(allProducts.map(p => p.category).filter(Boolean))]

  return (
    <div className="flex flex-col h-full">
      {/* Search Header */}
      <div className="p-4 pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-muted)' }} />
            <input ref={searchRef} type="text" value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleBarcodeScan}
              placeholder={barcodeMode ? 'Scan barcode / enter SKU...' : 'Search products... (F2)'}
              className="input-field pl-9 pr-4 text-sm h-9" autoFocus />
          </div>
          <button onClick={() => setBarcodeMode(b => !b)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all
              ${barcodeMode
                ? 'bg-purple-base border-purple-base text-white shadow-glow-sm'
                : 'border-[var(--color-border)] text-[var(--color-muted)] hover:border-purple-dim'}`}>
            <ScanLine size={13} /> Scan
          </button>
          <button onClick={loadProducts}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all border-[var(--color-border)] text-[var(--color-muted)] hover:border-purple-dim"
            title="Refresh products from server">
            ↻
          </button>
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all
                ${selectedCategory === cat ? 'bg-purple-base text-white' : 'border text-[var(--color-muted)] hover:text-[var(--color-text)]'}`}
              style={selectedCategory !== cat ? { borderColor: 'var(--color-border)', background: 'var(--color-panel)' } : {}}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3" style={{ color: 'var(--color-muted)' }}>
            <Loader2 size={28} className="animate-spin opacity-40" />
            <p className="text-sm">Loading products...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3" style={{ color: 'var(--color-muted)' }}>
            <Package size={32} className="opacity-40" />
            <p className="text-sm">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 animate-fade-in">
            {results.map(product => (
              <ProductCard
                key={product._id} product={product} onAdd={addItem}
                originalPrice={allProducts.find(p => p._id === product._id)?.price}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t text-xs flex items-center justify-between"
        style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}>
        <span>{results.length} products · F2 to search</span>
        <div className="flex items-center gap-3">
          {Object.keys(priceOverrides).length > 0 && (
            <span className="text-accent-amber">⚡ {Object.keys(priceOverrides).length} price overrides</span>
          )}
          {offline && (
            <span className="flex items-center gap-1 text-accent-amber">
              <WifiOff size={10} /> Offline mode
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductCard({ product, onAdd, originalPrice }) {
  const [added, setAdded]  = useState(false)
  const catColor           = CATEGORY_COLORS[product.category] || 'bg-gray-500/10 text-gray-400'
  const lowStock           = product.stock > 0 && product.stock < 10
  const priceChanged       = originalPrice !== undefined && originalPrice !== product.price

  const handleAdd = () => {
    onAdd(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 600)
  }

  return (
    <button onClick={handleAdd}
      className={`card p-3 text-left flex flex-col gap-2 cursor-pointer transition-all duration-150 active:scale-95 group
        ${added ? 'border-purple-base shadow-glow-sm' : 'hover:border-purple-dim/50'}`}>
      <div className="flex items-start justify-between gap-1">
        <p className="text-xs font-medium leading-tight line-clamp-2 flex-1" style={{ color: 'var(--color-text)' }}>
          {product.name}
        </p>
        <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-all
          ${added ? 'bg-purple-base text-white' : 'bg-purple-faint text-purple-glow group-hover:bg-purple-base group-hover:text-white'}`}>
          <Plus size={12} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="font-display font-bold text-sm" style={{ color: 'var(--color-text)' }}>₹{product.price}</span>
          {priceChanged && (
            <span className="text-xs line-through" style={{ color: 'var(--color-muted)' }}>₹{originalPrice}</span>
          )}
        </div>
        <span className={`tag ${catColor}`}>{product.category}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono" style={{ color: 'var(--color-muted)' }}>{product.sku}</span>
        {lowStock && (
          <span className="flex items-center gap-1 text-accent-amber text-xs">
            <AlertTriangle size={10} />{product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <span className="text-xs text-accent-red">Out of stock</span>
        )}
      </div>
    </button>
  )
}
