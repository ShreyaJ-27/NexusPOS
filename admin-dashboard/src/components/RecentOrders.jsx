import React, { useState, useEffect } from 'react'
import { Banknote, CreditCard, Smartphone, RefreshCw, Loader2 } from 'lucide-react'
import { bridgeReadOrders, bridgeSubscribe } from '../shared/posDataBridge'
import { getOrders } from '../services/api'
import { RECENT_ORDERS } from '../data/dummyData'

const PAY_ICON  = { cash: Banknote, card: CreditCard, upi: Smartphone }
const PAY_COLOR = { cash: 'text-gold bg-gold/10', card: 'text-sky bg-sky/10', upi: 'text-violet bg-violet/10' }

export default function RecentOrders() {
  const [liveOrders, setLiveOrders]   = useState(() => bridgeReadOrders())
  const [apiOrders, setApiOrders]     = useState([])
  const [loadingApi, setLoadingApi]   = useState(true)

  const fetchApiOrders = async () => {
    try {
      const res = await getOrders({ limit: 20 })
      const orders = (res.data.orders || []).map(o => ({
        id:        o._id,
        cashier:   'Staff',
        store:     'Main Store',
        items:     (o.items || []).reduce((s, i) => s + i.quantity, 0),
        total:     o.totalAmount,
        payMethod: o.paymentMethod,
        time:      new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        isApi:     true,
        createdAt: o.createdAt,
      }))
      setApiOrders(orders)
    } catch {
      setApiOrders([])
    } finally {
      setLoadingApi(false)
    }
  }

// Fetch real orders from backend
  useEffect(() => {
    fetchApiOrders()
    const t = setInterval(fetchApiOrders, 15000) // refresh every 15s
    return () => clearInterval(t)
  }, [])

  // Also watch localStorage bridge for same-tab POS sales
  useEffect(() => {
    const unsub    = bridgeSubscribe(key => {
      if (key === 'nexus_pos_orders') setLiveOrders(bridgeReadOrders())
    })
    const interval = setInterval(() => setLiveOrders(bridgeReadOrders()), 5000)
    return () => { unsub(); clearInterval(interval) }
  }, [])

  // Merge: bridge orders (most recent, marked live) + API orders + dummy seed
  // Deduplicate by id
  const bridgeMapped = liveOrders.slice(0, 10).map(o => ({
    id:        o.id || o.orderNumber,
    cashier:   o.cashier || 'Cashier',
    store:     o.store || 'Main Store',
    items:     o.bill?.itemCount ?? (o.items?.reduce((s, i) => s + i.quantity, 0) ?? 0),
    total:     o.bill?.total ?? o.total ?? 0,
    payMethod: o.paymentMethod,
    time:      new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    isLive:    true,
    createdAt: o.createdAt,
  }))

  const seenIds = new Set(bridgeMapped.map(o => o.id))
  const apiFiltered = apiOrders.filter(o => !seenIds.has(o.id))
  const apiIds = new Set(apiFiltered.map(o => o.id))

  const dummyFiltered = RECENT_ORDERS.filter(o => !seenIds.has(o.id) && !apiIds.has(o.id))

  const combined = [...bridgeMapped, ...apiFiltered, ...dummyFiltered].slice(0, 12)
  const hasRealData = bridgeMapped.length > 0 || apiOrders.length > 0

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3.5 border-b" style={{ borderColor: '#2a2a38' }}>
        <div className="flex items-center gap-2">
          <h3 className="font-display font-bold text-sm text-text">Recent Orders</h3>
          {liveOrders.length > 0 && (
            <span className="badge bg-jade/10 text-jade flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-jade animate-pulse" />
              {liveOrders.length} live
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: '#555570' }}>
            {hasRealData ? 'From backend + POS' : 'Demo data'}
          </span>
          <button onClick={fetchApiOrders}
            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-float transition-colors"
            style={{ color: '#555570' }}>
            {loadingApi ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
          </button>
        </div>
      </div>

      {combined.length === 0 ? (
        <div className="flex flex-col items-center py-10 gap-2" style={{ color: '#555570' }}>
          <p className="text-sm">No orders yet</p>
          <p className="text-xs">Complete a sale on the POS terminal</p>
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: '#1f1f28' }}>
          {combined.map((order, i) => {
            const Icon = PAY_ICON[order.payMethod] || CreditCard
            const pc   = PAY_COLOR[order.payMethod] || 'text-violet bg-violet/10'
            return (
              <div key={order.id + i}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-float/50 transition-colors ${order.isLive ? 'border-l-2' : ''}`}
                style={order.isLive ? { borderLeftColor: '#10b981' } : {}}>
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0
                  ${order.isLive ? 'bg-jade' : order.isApi ? 'bg-gold/60' : 'bg-muted'}`}
                  style={order.isLive ? { boxShadow: '0 0 6px rgba(16,185,129,0.6)' } : {}} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono font-medium text-text truncate">{order.id}</p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: '#555570' }}>
                    {order.cashier} · {order.store}
                    {order.isLive && <span className="ml-1 text-jade">· live</span>}
                    {order.isApi && !order.isLive && <span className="ml-1 text-gold/70">· db</span>}
                  </p>
                </div>
                <div className="text-center hidden sm:block">
                  <p className="text-xs font-mono text-soft">{order.items} items</p>
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs ${pc}`}>
                  <Icon size={11} />
                  <span className="capitalize">{order.payMethod}</span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-gold-bright">
                    ₹{(order.total || 0).toFixed(2)}
                  </p>
                  <p className="text-xs" style={{ color: '#555570' }}>{order.time}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
