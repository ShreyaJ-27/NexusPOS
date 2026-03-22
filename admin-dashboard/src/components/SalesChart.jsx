import React, { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { DAILY_REVENUE, MONTHLY_REVENUE } from '../data/dummyData'

const fmt = (v) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card-float px-3 py-2.5 text-xs shadow-panel" style={{ border: '1px solid #3a3a4a' }}>
      <p className="font-mono font-bold mb-1.5 text-soft">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: p.color }} />
          {p.name}: <span className="font-mono font-semibold ml-1">
            {p.name === 'Revenue' || p.name === 'Target' ? fmt(p.value) : p.value}
          </span>
        </p>
      ))}
    </div>
  )
}

// apiStats shape: { dailyRevenue: [{ _id: "2024-03-21", revenue, orders }] }
export default function SalesChart({ apiStats }) {
  const [view, setView] = useState('daily')
  const [type, setType] = useState('area')

  // Use real daily data from API if available, else dummy
  const apiDaily = apiStats?.dailyRevenue?.map(d => ({
    date:    d._id,
    revenue: d.revenue,
    orders:  d.orders,
    target:  40000,
  })) || []

  const data = view === 'daily'
    ? (apiDaily.length > 0 ? apiDaily : DAILY_REVENUE)
    : MONTHLY_REVENUE

  const isLive = view === 'daily' && apiDaily.length > 0

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-display font-bold text-base text-text">Revenue Trend</h3>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>
            {view === 'daily'
              ? isLive ? `Last ${apiDaily.length} days (live from DB)` : 'Last 29 days (demo data)'
              : 'Last 12 months (demo data)'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border text-xs" style={{ borderColor: '#2a2a38' }}>
            {['daily', 'monthly'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 font-medium capitalize transition-colors
                  ${view === v ? 'bg-gold text-black' : 'text-soft hover:text-text'}`}
                style={view !== v ? { background: '#18181f' } : {}}>
                {v}
              </button>
            ))}
          </div>
          <div className="flex rounded-lg overflow-hidden border text-xs" style={{ borderColor: '#2a2a38' }}>
            {['area', 'bar'].map(t => (
              <button key={t} onClick={() => setType(t)}
                className={`px-3 py-1.5 font-medium capitalize transition-colors
                  ${type === t ? 'bg-float text-gold' : 'text-soft hover:text-text'}`}
                style={{ background: type !== t ? '#18181f' : undefined }}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        {type === 'area' ? (
          <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#d97706" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey={view === 'daily' ? 'date' : 'month'}
              tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false}
              interval={view === 'daily' ? Math.floor(data.length / 6) : 0} />
            <YAxis yAxisId="rev" orientation="left"
              tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`}
              tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="ord" orientation="right"
              tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            {view === 'daily' && (
              <ReferenceLine yAxisId="rev" y={40000} stroke="#f43f5e" strokeDasharray="4 4"
                strokeOpacity={0.5} label={{ value: 'Target', fill: '#f43f5e', fontSize: 10 }} />
            )}
            <Area yAxisId="rev" type="monotone" dataKey="revenue" name="Revenue"
              stroke="#d97706" strokeWidth={2} fill="url(#revGrad)" dot={false}
              activeDot={{ r: 4, fill: '#f59e0b' }} />
            <Area yAxisId="ord" type="monotone" dataKey="orders" name="Orders"
              stroke="#38bdf8" strokeWidth={1.5} fill="url(#ordGrad)" dot={false}
              activeDot={{ r: 4, fill: '#38bdf8' }} />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} barGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey={view === 'daily' ? 'date' : 'month'}
              tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false}
              interval={view === 'daily' ? Math.floor(data.length / 6) : 0} />
            <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`}
              tick={{ fill: '#555570', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="revenue" name="Revenue" fill="#d97706" radius={[3, 3, 0, 0]} opacity={0.85} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
