import React, { useState, useMemo, useEffect } from 'react'
import { Search, AlertTriangle, XCircle, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react'
import { getProducts } from '../services/api'
import { INVENTORY } from '../data/dummyData'

const STATUS_CONFIG = {
  ok:  { label: 'In Stock',     color: 'text-jade',  bg: 'bg-jade/10',  icon: CheckCircle   },
  low: { label: 'Low Stock',    color: 'text-gold',  bg: 'bg-gold/10',  icon: AlertTriangle },
  out: { label: 'Out of Stock', color: 'text-coral', bg: 'bg-coral/10', icon: XCircle       },
}

const getStatus = (p) => p.stock === 0 ? 'out' : p.stock < 10 ? 'low' : 'ok'

export default function InventoryTable({ compact = false, useApi = false }) {
  const [search, setSearch]   = useState('')
  const [filter, setFilter]   = useState('all')
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [apiData, setApiData] = useState(null)

  useEffect(() => {
    if (useApi) {
      getProducts({ limit: 200 })
        .then(res => setApiData(res.data.products || []))
        .catch(() => setApiData(null))
    }
  }, [useApi])

  const source = (useApi && apiData) ? apiData.map(p => ({
    ...p,
    lowThreshold: 10,
    status: getStatus(p),
  })) : INVENTORY

  const data = useMemo(() => {
    let rows = source
    if (search.trim()) {
      const q = search.toLowerCase()
      rows = rows.filter(r => r.name.toLowerCase().includes(q) || r.sku.toLowerCase().includes(q))
    }
    if (filter !== 'all') rows = rows.filter(r => r.status === filter)
    rows = [...rows].sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey]
      if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase() }
      return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1)
    })
    return compact ? rows.filter(r => r.status !== 'ok').slice(0, 8) : rows
  }, [search, filter, sortKey, sortDir, compact, source])

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const SortIcon = ({ col }) => sortKey !== col
    ? <ChevronUp size={10} className="opacity-20" />
    : sortDir === 'asc' ? <ChevronUp size={10} className="text-gold" /> : <ChevronDown size={10} className="text-gold" />

  const counts = { all: source.length, low: source.filter(i=>i.status==='low').length, out: source.filter(i=>i.status==='out').length }

  return (
    <div className={compact ? '' : 'card p-0 overflow-hidden'}>
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b" style={{ borderColor: '#2a2a38' }}>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-base text-text">Inventory</h3>
            <span className="badge bg-float text-soft">{source.length} products</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {[{ key:'all', label:`All (${counts.all})` },{ key:'low', label:`Low (${counts.low})` },{ key:'out', label:`Out (${counts.out})` }]
              .map(({ key, label }) => (
                <button key={key} onClick={() => setFilter(key)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all font-medium
                    ${filter === key
                      ? key==='low' ? 'bg-gold/15 border-gold/40 text-gold-bright'
                        : key==='out' ? 'bg-coral/15 border-coral/40 text-coral'
                        : 'bg-gold/10 border-gold/30 text-gold'
                      : 'border-line text-soft hover:border-gold/30 hover:text-text'}`}>
                  {label}
                </button>
              ))}
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#555570' }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search..." className="input pl-8 h-8 text-xs w-44" />
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: '#111118', borderBottom: '1px solid #2a2a38' }}>
              {[{key:'name',label:'Product'},{key:'sku',label:'SKU'},{key:'category',label:'Category'},{key:'price',label:'Price'},{key:'stock',label:'Stock'},{key:'status',label:'Status'}]
                .map(col => (
                  <th key={col.key} onClick={() => toggleSort(col.key)}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer hover:text-gold select-none transition-colors"
                    style={{ color: '#555570' }}>
                    <div className="flex items-center gap-1">{col.label}<SortIcon col={col.key} /></div>
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, i) => {
              const sc   = STATUS_CONFIG[item.status]
              const Icon = sc.icon
              const pct  = Math.min(100, (item.stock / ((item.lowThreshold || 10) * 5)) * 100)
              return (
                <tr key={item._id}
                  className="border-b transition-colors hover:bg-float/50"
                  style={{ borderColor: '#1f1f28' }}>
                  <td className="px-4 py-3"><p className="text-xs font-medium text-text">{item.name}</p></td>
                  <td className="px-4 py-3"><span className="text-xs font-mono" style={{ color: '#555570' }}>{item.sku}</span></td>
                  <td className="px-4 py-3"><span className="badge bg-float text-soft">{item.category}</span></td>
                  <td className="px-4 py-3"><span className="text-xs font-mono font-semibold text-text">₹{item.price}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: '#2a2a38' }}>
                        <div className="h-full rounded-full"
                          style={{ width: `${pct}%`, background: item.status==='out'?'#f43f5e':item.status==='low'?'#d97706':'#10b981' }} />
                      </div>
                      <span className={`text-xs font-mono font-bold ${item.status==='out'?'text-coral':item.status==='low'?'text-gold':'text-jade'}`}>
                        {item.stock}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${sc.bg} ${sc.color} flex items-center gap-1 w-fit`}>
                      <Icon size={10} />{sc.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {data.length === 0 && (
          <div className="text-center py-8 text-xs" style={{ color: '#555570' }}>No products match</div>
        )}
      </div>
    </div>
  )
}
