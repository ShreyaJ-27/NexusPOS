import React from 'react'
import { Store, TrendingUp, TrendingDown, Users, ShoppingBag, MapPin } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { STORES, MONTHLY_REVENUE } from '../data/dummyData'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card-float px-3 py-2 text-xs shadow-panel" style={{ border: '1px solid #3a3a4a' }}>
      <p className="font-mono font-bold mb-1 text-soft">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.fill }}>
          {p.name}: <span className="font-semibold">₹{p.value?.toLocaleString('en-IN')}</span>
        </p>
      ))}
    </div>
  )
}

// Simulate per-store monthly splits
const storeMonthly = MONTHLY_REVENUE.map(m => ({
  month: m.month,
  Koramangala: Math.round(m.revenue * 0.425),
  Indiranagar:  Math.round(m.revenue * 0.332),
  Whitefield:   Math.round(m.revenue * 0.243),
}))

export default function Stores() {
  return (
    <div className="p-6 space-y-6 page-enter overflow-y-auto">

      {/* Store Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STORES.map((store, i) => (
          <div key={store.id}
            className="card p-5 flex flex-col gap-4 animate-fade-up hover:border-gold/30 transition-all cursor-default"
            style={{ animationDelay: `${i * 80}ms` }}>

            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
                <Store size={18} className="text-gold" />
              </div>
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg
                ${store.growth >= 0 ? 'bg-jade/10 text-jade' : 'bg-coral/10 text-coral'}`}>
                {store.growth >= 0 ? '+' : ''}{store.growth}% MoM
              </span>
            </div>

            {/* Name */}
            <div>
              <p className="font-display font-bold text-sm text-text leading-tight">
                {store.name.split('—')[0].trim()}
              </p>
              <p className="font-display font-bold text-xs" style={{ color: '#d97706' }}>
                {store.name.split('—')[1]?.trim()}
              </p>
              <div className="flex items-center gap-1 mt-1.5">
                <MapPin size={10} style={{ color: '#555570' }} />
                <p className="text-xs" style={{ color: '#555570' }}>{store.location}</p>
              </div>
            </div>

            {/* Metrics grid */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: '#2a2a38' }}>
              {[
                { icon: ShoppingBag, label: 'Revenue',    value: `₹${(store.revenue/1000).toFixed(0)}K` },
                { icon: ShoppingBag, label: 'Orders',     value: store.orders.toLocaleString()           },
                { icon: Users,       label: 'Cashiers',   value: store.cashiers                          },
                { icon: TrendingUp,  label: 'Avg Order',  value: `₹${store.avgOrder}`                   },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-lg p-2" style={{ background: '#111118' }}>
                  <p className="text-xs" style={{ color: '#555570' }}>{label}</p>
                  <p className="font-display font-bold text-sm text-text mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            {/* Top product */}
            <div className="flex items-center justify-between py-2 px-3 rounded-lg" style={{ background: '#111118' }}>
              <p className="text-xs" style={{ color: '#555570' }}>Top Product</p>
              <p className="text-xs font-medium text-gold-bright">{store.topProduct}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue comparison chart */}
      <div className="card p-5">
        <div className="mb-4">
          <h3 className="font-display font-bold text-base text-text">Revenue by Store — 12 Months</h3>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>Monthly comparison across all locations</p>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={storeMonthly} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} barGap={3} barCategoryGap="25%">
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#555570', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, color: '#9090aa', paddingTop: 12 }} />
            <Bar dataKey="Koramangala" fill="#d97706" radius={[3,3,0,0]} opacity={0.9} />
            <Bar dataKey="Indiranagar"  fill="#818cf8" radius={[3,3,0,0]} opacity={0.9} />
            <Bar dataKey="Whitefield"   fill="#38bdf8" radius={[3,3,0,0]} opacity={0.9} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Store performance table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3.5 border-b" style={{ borderColor: '#2a2a38' }}>
          <h3 className="font-display font-bold text-sm text-text">Performance Comparison</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: '#111118', borderBottom: '1px solid #2a2a38' }}>
              {['Store', 'Revenue', 'Orders', 'Avg Order', 'Cashiers', 'Growth'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: '#555570' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STORES.map((store, i) => (
              <tr key={store.id} className="border-b transition-colors hover:bg-float/50"
                style={{ borderColor: '#1f1f28' }}>
                <td className="px-4 py-3">
                  <p className="text-xs font-semibold text-text">{store.name.split('—')[1]?.trim()}</p>
                  <p className="text-xs" style={{ color: '#555570' }}>{store.location}</p>
                </td>
                <td className="px-4 py-3 font-mono font-bold text-xs text-gold-bright">
                  ₹{store.revenue.toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-text">{store.orders.toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-xs text-text">₹{store.avgOrder}</td>
                <td className="px-4 py-3 text-xs text-text">{store.cashiers}</td>
                <td className="px-4 py-3">
                  <span className={`flex items-center gap-1 text-xs font-mono font-bold w-fit
                    ${store.growth >= 0 ? 'text-jade' : 'text-coral'}`}>
                    {store.growth >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {store.growth >= 0 ? '+' : ''}{store.growth}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
