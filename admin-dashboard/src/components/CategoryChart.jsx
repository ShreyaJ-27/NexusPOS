import React from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { CATEGORY_REVENUE } from '../data/dummyData'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="card-float px-3 py-2 text-xs shadow-panel" style={{ border: '1px solid #3a3a4a' }}>
      <p className="font-semibold text-text mb-1">{d.category}</p>
      <p style={{ color: d.color }}>₹{d.revenue.toLocaleString('en-IN')}</p>
      <p className="text-soft">{d.pct}% of total</p>
    </div>
  )
}

export default function CategoryChart() {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="font-display font-bold text-base text-text">Revenue by Category</h3>
        <p className="text-xs mt-0.5" style={{ color: '#555570' }}>This month's breakdown</p>
      </div>

      <div className="flex items-center gap-4">
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie data={CATEGORY_REVENUE} dataKey="revenue" cx="50%" cy="50%"
              innerRadius={42} outerRadius={65} paddingAngle={3} strokeWidth={0}>
              {CATEGORY_REVENUE.map((entry, i) => (
                <Cell key={i} fill={entry.color} opacity={0.9} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="flex-1 space-y-2">
          {CATEGORY_REVENUE.map(cat => (
            <div key={cat.category} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
              <span className="text-xs flex-1 truncate" style={{ color: '#9090aa' }}>{cat.category}</span>
              <span className="text-xs font-mono font-semibold text-text">{cat.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
