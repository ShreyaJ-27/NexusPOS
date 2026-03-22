import React, { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, RadarChart,
  PolarGrid, PolarAngleAxis, Radar,
} from 'recharts'
import { getDashboardStats, getOrders } from '../services/api'
import { useAdminRefresh } from '../components/Topbar'
import {
  MONTHLY_REVENUE, HOURLY_SALES, TOP_PRODUCTS, CATEGORY_REVENUE,
} from '../data/dummyData'
import { Loader2 } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card-float px-3 py-2 text-xs shadow-panel" style={{ border: '1px solid #3a3a4a' }}>
      <p className="font-mono font-bold mb-1 text-soft">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#f59e0b' }}>
          {p.name}: <span className="font-semibold">{typeof p.value === 'number' && p.value > 999 ? `₹${p.value.toLocaleString('en-IN')}` : p.value}</span>
        </p>
      ))}
    </div>
  )
}

const heatColor = (val, max) => {
  const pct = val / max
  if (pct > 0.8) return '#d97706'
  if (pct > 0.6) return '#f59e0b55'
  if (pct > 0.4) return '#f59e0b33'
  if (pct > 0.2) return '#f59e0b18'
  return '#2a2a38'
}

export default function Analytics() {
  const [apiStats, setApiStats]   = useState(null)
  const [loading, setLoading]     = useState(true)
  const [hoverCell, setHoverCell] = useState(null)

  const fetchStats = async () => {
    setLoading(true)
    try {
      const res = await getDashboardStats()
      setApiStats(res.data)
    } catch {
      setApiStats(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStats() }, [])
  useAdminRefresh(fetchStats)

  // Use real daily data from backend or fall back to dummy
  const dailyData = apiStats?.dailyRevenue?.map(d => ({
    date:    d._id,
    revenue: d.revenue,
    orders:  d.orders,
  })) || MONTHLY_REVENUE.slice(-7).map((m, i) => ({ date: m.month, revenue: m.revenue / 30, orders: Math.round(m.orders / 30) }))

  // Top products from API or dummy
  const topProducts = (apiStats?.topProducts?.length > 0 ? apiStats.topProducts : TOP_PRODUCTS)
    .slice(0, 10)
    .map((p, i) => ({ name: (p.name || '').split(' ').slice(0, 2).join(' '), revenue: p.revenue || 0 }))

  const radarData = CATEGORY_REVENUE.map(c => ({
    subject: c.category.split(' ')[0],
    revenue: Math.round(c.revenue / 10000),
    units:   Math.round(c.pct * 3),
  }))

  const days      = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const maxHourly = Math.max(...HOURLY_SALES.flatMap(r => days.map(d => r[d])))

  // Payment split from API
  const paymentChartData = apiStats?.paymentSplit?.length > 0
    ? apiStats.paymentSplit.map(p => ({
        method:  (p._id || '').charAt(0).toUpperCase() + (p._id || '').slice(1),
        revenue: Math.round(p.total),
        orders:  p.count,
      }))
    : [{ method: 'Cash', revenue: 571175, orders: 1200 }, { method: 'UPI', revenue: 884400, orders: 1856 }, { method: 'Card', revenue: 386925, orders: 791 }]

  return (
    <div className="p-6 space-y-6 page-enter overflow-y-auto">

      {/* Status */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs" style={{ color: '#555570' }}>
            {loading ? 'Fetching analytics...'
              : apiStats ? '✓ Live data from backend'
              : '⚠ Backend offline — showing demo data'}
          </p>
        </div>
        <button onClick={fetchStats}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all hover:border-gold/40"
          style={{ borderColor: '#2a2a38', color: '#555570', background: '#18181f' }}>
          {loading ? <Loader2 size={11} className="animate-spin" /> : '↻'} Refresh
        </button>
      </div>

      {/* Monthly Revenue Bar */}
      <div className="card p-5">
        <div className="mb-4">
          <h3 className="font-display font-bold text-base text-text">Monthly Revenue</h3>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>
            {apiStats ? 'From database' : 'Demo data — 12 months'}
          </p>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={MONTHLY_REVENUE} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#555570', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => `₹${(v / 100000).toFixed(1)}L`} tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="revenue" name="Revenue (₹)" fill="#d97706" radius={[4, 4, 0, 0]} opacity={0.85} />
            <Bar dataKey="orders"  name="Orders"      fill="#38bdf8" radius={[4, 4, 0, 0]} opacity={0.6} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Daily Revenue (last 7 days from API) + Payment split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-display font-bold text-sm text-text mb-1">
            Daily Revenue {apiStats ? '(live · last 7 days)' : '(demo)'}
          </h3>
          <p className="text-xs mb-4" style={{ color: '#555570' }}>Revenue and order count per day</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="#d97706" radius={[3, 3, 0, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-sm text-text mb-1">
            Payment Method Split {apiStats ? '(live)' : '(demo)'}
          </h3>
          <p className="text-xs mb-4" style={{ color: '#555570' }}>Revenue by payment method</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={paymentChartData} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
              <XAxis dataKey="method" tick={{ fill: '#9090aa', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" radius={[4, 4, 0, 0]}
                fill="#818cf8" opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Radar + Top products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-display font-bold text-sm text-text mb-1">Category Performance</h3>
          <p className="text-xs mb-4" style={{ color: '#555570' }}>Revenue vs unit share by category</p>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#2a2a38" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#9090aa', fontSize: 11 }} />
              <Radar name="Revenue (₹10K)" dataKey="revenue" stroke="#d97706" fill="#d97706" fillOpacity={0.2} />
              <Radar name="Unit share"     dataKey="units"   stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.15} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-display font-bold text-sm text-text mb-1">
            Top Products {apiStats?.topProducts?.length ? '(live from DB)' : '(demo)'}
          </h3>
          <p className="text-xs mb-3" style={{ color: '#555570' }}>Revenue ranking</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topProducts} layout="vertical"
              margin={{ top: 0, right: 5, bottom: 0, left: 65 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" horizontal={false} />
              <XAxis type="number" tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`}
                tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name"
                tick={{ fill: '#9090aa', fontSize: 10 }} axisLine={false} tickLine={false} width={62} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="#d97706" radius={[0, 4, 4, 0]} opacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly Heatmap */}
      <div className="card p-5">
        <div className="mb-4">
          <h3 className="font-display font-bold text-base text-text">Peak Hours Heatmap</h3>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>Average orders per hour by day — demo data</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="w-12 text-left pb-2" style={{ color: '#555570' }}>Hour</th>
                {dayLabels.map(d => (
                  <th key={d} className="pb-2 text-center font-medium" style={{ color: '#9090aa' }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURLY_SALES.map(row => (
                <tr key={row.hour}>
                  <td className="py-0.5 pr-3 font-mono text-xs" style={{ color: '#555570' }}>{row.hour}</td>
                  {days.map(d => {
                    const val = row[d]
                    const key = `${row.hour}-${d}`
                    const isHov = hoverCell === key
                    return (
                      <td key={d} className="py-0.5 px-0.5">
                        <div className="h-7 rounded flex items-center justify-center text-xs font-mono cursor-default transition-all"
                          style={{
                            background: heatColor(val, maxHourly),
                            color: val / maxHourly > 0.5 ? '#0a0a0f' : '#9090aa',
                            transform: isHov ? 'scale(1.1)' : 'scale(1)',
                            border: isHov ? '1px solid #d97706' : '1px solid transparent',
                          }}
                          onMouseEnter={() => setHoverCell(key)}
                          onMouseLeave={() => setHoverCell(null)}>
                          {val}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs" style={{ color: '#555570' }}>Low</span>
          {['#2a2a38', '#f59e0b18', '#f59e0b33', '#f59e0b55', '#d97706'].map((c, i) => (
            <div key={i} className="w-6 h-3 rounded-sm" style={{ background: c }} />
          ))}
          <span className="text-xs" style={{ color: '#555570' }}>High</span>
        </div>
      </div>

      {/* Order trend line */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-sm text-text mb-4">Order Volume Trend</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={MONTHLY_REVENUE} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#555570', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="orders" name="Orders" stroke="#10b981"
              strokeWidth={2.5} dot={{ fill: '#10b981', r: 3 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
