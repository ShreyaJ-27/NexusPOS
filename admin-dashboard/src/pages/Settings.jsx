import React, { useState } from 'react'
import { Save, CheckCircle, Store, Percent, Bell, Shield, Database } from 'lucide-react'
import { bridgeWritePrices } from '../shared/posDataBridge'

const Section = ({ icon: Icon, title, children }) => (
  <div className="card overflow-hidden animate-fade-up">
    <div className="flex items-center gap-3 px-5 py-3.5 border-b" style={{ borderColor: '#2a2a38' }}>
      <div className="w-7 h-7 rounded-lg bg-gold/10 flex items-center justify-center">
        <Icon size={14} className="text-gold" />
      </div>
      <h3 className="font-display font-bold text-sm text-text">{title}</h3>
    </div>
    <div className="p-5 space-y-4">{children}</div>
  </div>
)

const Field = ({ label, desc, children }) => (
  <div className="flex items-start justify-between gap-4">
    <div className="flex-1">
      <p className="text-xs font-medium text-text">{label}</p>
      {desc && <p className="text-xs mt-0.5" style={{ color: '#555570' }}>{desc}</p>}
    </div>
    <div className="flex-shrink-0">{children}</div>
  </div>
)

const Toggle = ({ checked, onChange }) => (
  <button onClick={() => onChange(!checked)}
    className={`w-10 h-5 rounded-full transition-all relative flex-shrink-0 ${checked ? 'bg-gold' : 'bg-float'}`}
    style={{ border: '1px solid ' + (checked ? '#d97706' : '#2a2a38') }}>
    <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-all ${checked ? 'left-5' : 'left-0.5'}`} />
  </button>
)

export default function Settings() {
  const [saved, setSaved]   = useState(false)
  const [settings, setSettings] = useState({
    storeName:         'NexusMart',
    storeAddress:      'Koramangala, Bengaluru — 560034',
    phone:             '+91 98765 43210',
    gstin:             '27AADCN1234F1ZQ',
    taxRate:           18,
    currency:          'INR',
    lowStockThreshold: 10,
    autoReorder:       false,
    emailAlerts:       true,
    smsAlerts:         false,
    dailyReport:       true,
    twoFactor:         false,
    sessionTimeout:    30,
  })

  const set = (key, val) => { setSettings(p => ({ ...p, [key]: val })); setSaved(false) }

  const save = () => {
    // If tax rate changed, write a special key to bridge so POS CartStore can pick it up
    const bridge = window._nexusBridgeTaxRate
    if (!bridge || bridge !== settings.taxRate) {
      window._nexusBridgeTaxRate = settings.taxRate
      // Also store in localStorage so POS can read it on next load
      localStorage.setItem('nexus_pos_taxrate', String(settings.taxRate / 100))
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'nexus_pos_taxrate',
        newValue: String(settings.taxRate / 100),
      }))
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-6 space-y-5 page-enter overflow-y-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-base text-text">System Settings</h2>
          <p className="text-xs mt-0.5" style={{ color: '#555570' }}>Global configuration for NexusPOS</p>
        </div>
        <button onClick={save}
          className="btn-gold flex items-center gap-1.5 text-xs h-8 px-4 rounded-lg">
          {saved ? <CheckCircle size={13} /> : <Save size={13} />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <Section icon={Store} title="Store Information">
        {[
          { key: 'storeName',    label: 'Store Name',    desc: 'Appears on receipts and reports' },
          { key: 'storeAddress', label: 'Address',       desc: 'Primary store address'           },
          { key: 'phone',        label: 'Contact Phone', desc: 'Customer support number'         },
          { key: 'gstin',        label: 'GSTIN',         desc: 'GST Identification Number'       },
        ].map(f => (
          <Field key={f.key} label={f.label} desc={f.desc}>
            <input value={settings[f.key]} onChange={e => set(f.key, e.target.value)}
              className="input w-56 h-8 text-xs" />
          </Field>
        ))}
        <Field label="Currency" desc="System-wide currency">
          <select value={settings.currency} onChange={e => set('currency', e.target.value)}
            className="input w-28 h-8 text-xs">
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </Field>
      </Section>

      <Section icon={Percent} title="Tax & Stock Configuration">
        <Field label="Default GST Rate (%)" desc="Saved to bridge — POS terminal reads it on save">
          <div className="flex items-center gap-2">
            <input type="number" min="0" max="100" value={settings.taxRate}
              onChange={e => set('taxRate', parseFloat(e.target.value))}
              className="input w-20 h-8 text-xs text-center font-mono" />
            <span className="text-xs text-soft">%</span>
          </div>
        </Field>
        <Field label="Low Stock Threshold" desc="Alert when stock drops below this value">
          <input type="number" min="1" value={settings.lowStockThreshold}
            onChange={e => set('lowStockThreshold', parseInt(e.target.value))}
            className="input w-20 h-8 text-xs text-center font-mono" />
        </Field>
        <Field label="Auto Reorder Alerts" desc="Flag products for reorder automatically">
          <Toggle checked={settings.autoReorder} onChange={v => set('autoReorder', v)} />
        </Field>
      </Section>

      <Section icon={Bell} title="Notifications">
        {[
          { key: 'emailAlerts', label: 'Email Alerts',  desc: 'Daily sales and alerts by email'       },
          { key: 'smsAlerts',   label: 'SMS Alerts',    desc: 'Critical stock-out alerts via SMS'      },
          { key: 'dailyReport', label: 'Daily Report',  desc: 'Auto-send summary report every morning' },
        ].map(f => (
          <Field key={f.key} label={f.label} desc={f.desc}>
            <Toggle checked={settings[f.key]} onChange={v => set(f.key, v)} />
          </Field>
        ))}
      </Section>

      <Section icon={Shield} title="Security">
        <Field label="Two-Factor Authentication" desc="Require OTP for admin login">
          <Toggle checked={settings.twoFactor} onChange={v => set('twoFactor', v)} />
        </Field>
        <Field label="Session Timeout (mins)" desc="Auto-logout after inactivity">
          <select value={settings.sessionTimeout}
            onChange={e => set('sessionTimeout', parseInt(e.target.value))}
            className="input w-28 h-8 text-xs">
            {[15, 30, 60, 120].map(v => <option key={v} value={v}>{v} min</option>)}
          </select>
        </Field>
      </Section>

      <Section icon={Database} title="System Info">
        {[
          { label: 'Version',     value: 'NexusPOS v1.0.0'       },
          { label: 'Database',    value: 'MongoDB · retailsync'   },
          { label: 'Backend',     value: 'http://localhost:5000'  },
          { label: 'POS',         value: 'http://localhost:3000'  },
          { label: 'Admin',       value: 'http://localhost:3001'  },
          { label: 'Environment', value: 'Development'            },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <span className="text-xs" style={{ color: '#555570' }}>{label}</span>
            <span className="text-xs font-mono font-medium text-text">{value}</span>
          </div>
        ))}
      </Section>
    </div>
  )
}
