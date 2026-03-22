import React from 'react'
import { TrendingUp, TrendingDown, IndianRupee, ShoppingBag, BarChart2, Package, AlertTriangle, Store } from 'lucide-react'

const ICONS = {
  rupee: IndianRupee, trend: TrendingUp, bag: ShoppingBag,
  chart: BarChart2,   box: Package,      alert: AlertTriangle, store: Store,
}

const fmt = (n) => {
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`
  if (n >= 1000)   return `${(n / 1000).toFixed(1)}K`
  return String(Math.round(n))
}

export default function StatCard({ stat, delay = 0, accent = false, live = false }) {
  const { value, prev, label, icon } = stat
  const change = prev ? (((value - prev) / prev) * 100).toFixed(1) : null
  const up      = change !== null && parseFloat(change) >= 0
  const Icon    = ICONS[icon] || BarChart2
  const isRupee = icon === 'rupee' || icon === 'trend'

  return (
    <div className="card p-4 flex flex-col gap-3 animate-fade-up hover:border-gold/30 transition-all cursor-default relative overflow-hidden"
      style={{ animationDelay: `${delay}ms`, borderColor: accent ? 'rgba(217,119,6,0.35)' : undefined }}>

      {/* Live indicator */}
      {live && (
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-jade animate-pulse" />
          <span className="text-xs text-jade font-mono">live</span>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent ? 'bg-gold/15' : 'bg-float'}`}>
          <Icon size={16} className={accent ? 'text-gold-bright' : 'text-soft'} />
        </div>
        {change !== null && (
          <div className={`flex items-center gap-1 text-xs font-mono px-2 py-1 rounded-full ${up ? 'bg-jade/10 text-jade' : 'bg-coral/10 text-coral'}`}>
            {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {up ? '+' : ''}{change}%
          </div>
        )}
      </div>

      <div>
        <p className={`font-display font-bold text-2xl leading-none ${accent ? 'text-gold-glow stat-glow' : 'text-text'}`}>
          {isRupee ? '₹' : ''}{fmt(value)}
        </p>
        <p className="text-xs mt-1.5" style={{ color: '#9090aa' }}>{label}</p>
      </div>

      {prev !== undefined && (
        <div className="pt-2 border-t" style={{ borderColor: '#2a2a38' }}>
          <p className="text-xs" style={{ color: '#555570' }}>
            Baseline: {isRupee ? '₹' : ''}{fmt(prev)}
          </p>
        </div>
      )}
    </div>
  )
}
