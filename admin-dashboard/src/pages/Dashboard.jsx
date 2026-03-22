import React, { useState, useEffect } from 'react'
import StatCard       from '../components/StatCard'
import SalesChart     from '../components/SalesChart'
import CategoryChart  from '../components/CategoryChart'
import RecentOrders   from '../components/RecentOrders'
import InventoryTable from '../components/InventoryTable'
import { getDashboardStats }                        from '../services/api'
import { SUMMARY_STATS, TOP_PRODUCTS, PAYMENT_SPLIT, STORES } from '../data/dummyData'
import { bridgeComputeStats, bridgeSubscribe }      from '../shared/posDataBridge'
import { Trophy, Store, Banknote, CreditCard, Smartphone, Loader2 } from 'lucide-react'
import { useAdminRefresh } from '../components/Topbar'

const PAY_ICON = { Cash: Banknote, Card: CreditCard, UPI: Smartphone }

export default function Dashboard() {
  const [apiStats, setApiStats]   = useState(null)
  const [liveStats, setLiveStats] = useState(() => bridgeComputeStats())
  const [loading, setLoading]     = useState(true)

  const fetchStats = async () => {
    try {
      const res = await getDashboardStats()
      setApiStats(res.data)
    } catch {
      setApiStats(null)
    } finally {
      setLoading(false)
    }
  }

  // Fetch real stats from backend + refresh on interval
  useEffect(() => {
    fetchStats()
    const t = setInterval(fetchStats, 30000)
    return () => clearInterval(t)
  }, [])

  // Topbar refresh button
  useAdminRefresh(fetchStats)

  // Track localStorage bridge (same-session POS orders)
  useEffect(() => {
    const unsub = bridgeSubscribe(() => setLiveStats(bridgeComputeStats()))
    const t     = setInterval(() => setLiveStats(bridgeComputeStats()), 5000)
    return () => { unsub(); clearInterval(t) }
  }, [])

  // Build stat cards: prefer API data, fall back to dummy + bridge overlay
  const totalRevenue = apiStats?.totalRevenue  ?? (SUMMARY_STATS.totalRevenue.value + liveStats.totalRevenue)
  const todayRevenue = apiStats?.todayRevenue  ?? (SUMMARY_STATS.todayRevenue.value + liveStats.todayRevenue)
  const totalOrders  = apiStats?.totalOrders   ?? (SUMMARY_STATS.totalOrders.value  + liveStats.totalOrders)
  const avgOrder     = apiStats?.avgOrderValue ?? SUMMARY_STATS.avgOrderValue.value
  const totalProducts= apiStats?.totalProducts ?? SUMMARY_STATS.totalProducts.value
  const lowStockCount= apiStats?.lowStockProducts?.length ?? SUMMARY_STATS.lowStockItems.value

  const statsArray = [
    { value: totalRevenue,  prev: SUMMARY_STATS.totalRevenue.prev,   label: 'Total Revenue (₹)',  icon: 'rupee' },
    { value: todayRevenue,  prev: SUMMARY_STATS.todayRevenue.prev,   label: "Today's Revenue (₹)", icon: 'trend' },
    { value: totalOrders,   prev: SUMMARY_STATS.totalOrders.prev,    label: 'Total Orders',        icon: 'bag'   },
    { value: Math.round(avgOrder), prev: SUMMARY_STATS.avgOrderValue.prev, label: 'Avg Order Value', icon: 'chart' },
    { value: totalProducts, prev: SUMMARY_STATS.totalProducts.prev,  label: 'Products Listed',     icon: 'box'   },
    { value: lowStockCount, prev: SUMMARY_STATS.lowStockItems.prev,  label: 'Low Stock Alerts',    icon: 'alert' },
  ]

  // Payment split from API or bridge or dummy
  const payAgg = apiStats?.paymentSplit
  const paymentData = payAgg?.length > 0
    ? payAgg.map(p => ({
        method: p._id?.charAt(0).toUpperCase() + p._id?.slice(1),
        amount: p.total,
        pct:    Math.round((p.total / (apiStats.totalRevenue || 1)) * 100),
        color:  p._id === 'upi' ? '#818cf8' : p._id === 'cash' ? '#f59e0b' : '#38bdf8',
      }))
    : PAYMENT_SPLIT

  // Top products from API or dummy
  const topProducts = apiStats?.topProducts?.length > 0 ? apiStats.topProducts : TOP_PRODUCTS

  const isLive = (apiStats !== null) || liveStats.totalOrders > 0

  return (
    <div className="p-6 space-y-6 page-enter overflow-y-auto">

      {/* Status banner */}
      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl animate-fade-up`}
        style={{
          background: isLive ? 'rgba(16,185,129,0.08)' : 'rgba(217,119,6,0.08)',
          border: `1px solid ${isLive ? 'rgba(16,185,129,0.2)' : 'rgba(217,119,6,0.2)'}`,
        }}>
        {loading
          ? <Loader2 size={14} className="animate-spin text-gold" />
          : <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-jade animate-pulse' : 'bg-gold'}`} />
        }
        <p className={`text-xs font-medium ${isLive ? 'text-jade' : 'text-gold'}`}>
          {loading ? 'Connecting to backend...'
            : apiStats ? `Live · Backend connected · ₹${totalRevenue.toLocaleString('en-IN')} total revenue · ${totalOrders} orders`
            : 'Backend offline · showing demo data'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {statsArray.map((stat, i) => (
          <StatCard key={stat.label} stat={stat} delay={i * 60}
            accent={i === 0 || i === 1} live={isLive && i < 3} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2"><SalesChart apiStats={apiStats} /></div>
        <CategoryChart />
      </div>

      {/* Top Products + Payment Split + Stores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3.5 border-b" style={{ borderColor: '#2a2a38' }}>
            <Trophy size={15} className="text-gold" />
            <h3 className="font-display font-bold text-sm text-text">Top Products</h3>
            <span className="badge bg-float text-soft ml-auto">{apiStats ? 'From DB' : 'Demo'}</span>
          </div>
          <div className="divide-y" style={{ borderColor: '#1f1f28' }}>
            {topProducts.slice(0, 6).map((p, i) => {
              const maxRev = topProducts[0]?.revenue || 1
              const pct    = ((p.revenue || 0) / maxRev) * 100
              return (
                <div key={p.sku || i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-float/50 transition-colors">
                  <span className="text-xs font-mono w-5 text-center font-bold" style={{ color: i < 3 ? '#f59e0b' : '#555570' }}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-text truncate">{p.name}</p>
                    <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: '#2a2a38' }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: i < 3 ? '#d97706' : '#3a3a55' }} />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-bold text-text">₹{((p.revenue || 0) / 1000).toFixed(0)}K</p>
                    <p className="text-xs" style={{ color: '#555570' }}>{p.unitsSold || 0} units</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-4">
          {/* Payment Split */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-sm text-text">Payment Methods</h3>
              {isLive && <span className="badge bg-jade/10 text-jade text-xs">live</span>}
            </div>
            <div className="space-y-2.5">
              {paymentData.map(p => {
                const Icon = PAY_ICON[p.method] || CreditCard
                return (
                  <div key={p.method} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${p.color}18` }}>
                      <Icon size={13} style={{ color: p.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-text">{p.method}</span>
                        <span className="font-mono text-soft">₹{((p.amount || 0) / 1000).toFixed(0)}K · {p.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#2a2a38' }}>
                        <div className="h-full rounded-full" style={{ width: `${p.pct}%`, background: p.color }} />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Store Summary */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Store size={14} className="text-gold" />
              <h3 className="font-display font-bold text-sm text-text">Store Summary</h3>
            </div>
            <div className="space-y-2">
              {STORES.map(store => (
                <div key={store.id} className="flex items-center justify-between py-1.5">
                  <div>
                    <p className="text-xs font-medium text-text">{store.name.split('—')[1]?.trim()}</p>
                    <p className="text-xs" style={{ color: '#555570' }}>{store.orders} orders</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono font-bold text-gold-bright">₹{(store.revenue / 1000).toFixed(0)}K</p>
                    <p className={`text-xs font-mono ${store.growth >= 0 ? 'text-jade' : 'text-coral'}`}>
                      {store.growth >= 0 ? '+' : ''}{store.growth}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <RecentOrders />

      <div className="card overflow-hidden">
        <div className="px-4 py-3.5 border-b" style={{ borderColor: '#2a2a38' }}>
          <h3 className="font-display font-bold text-sm text-text">Stock Alerts</h3>
        </div>
        <InventoryTable compact={true} useApi={true} />
      </div>
    </div>
  )
}
