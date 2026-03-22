import React, { useState } from 'react'
import { Users, Shield, UserCheck, UserX, Search, Plus, Edit2, Trash2 } from 'lucide-react'
import { EMPLOYEES } from '../data/dummyData'

const ROLE_CONFIG = {
  admin:   { label: 'Admin',   color: 'text-gold',   bg: 'bg-gold/10',   border: 'border-gold/30'   },
  manager: { label: 'Manager', color: 'text-violet',  bg: 'bg-violet/10', border: 'border-violet/30' },
  cashier: { label: 'Cashier', color: 'text-sky',     bg: 'bg-sky/10',    border: 'border-sky/30'    },
}

const initials = (name) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

const AVATAR_COLORS = [
  'from-gold to-amber-500',
  'from-violet to-purple-600',
  'from-sky to-blue-500',
  'from-jade to-emerald-500',
  'from-coral to-rose-500',
]

export default function Employees() {
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [employees, setEmployees] = useState(EMPLOYEES)
  const [showModal, setShowModal] = useState(false)
  const [editEmp, setEditEmp] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'cashier', store: '', status: 'active' })

  const filtered = employees.filter(e => {
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase())
    const matchRole   = roleFilter === 'all' || e.role === roleFilter
    return matchSearch && matchRole
  })

  const roleCounts = {
    all:     employees.length,
    admin:   employees.filter(e => e.role === 'admin').length,
    manager: employees.filter(e => e.role === 'manager').length,
    cashier: employees.filter(e => e.role === 'cashier').length,
  }

  const openAdd = () => {
    setEditEmp(null)
    setForm({ name: '', email: '', role: 'cashier', store: '', status: 'active' })
    setShowModal(true)
  }

  const openEdit = (emp) => {
    setEditEmp(emp)
    setForm({ name: emp.name, email: emp.email, role: emp.role, store: emp.store, status: emp.status })
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name || !form.email) return
    if (editEmp) {
      setEmployees(prev => prev.map(e => e.id === editEmp.id ? { ...e, ...form } : e))
    } else {
      setEmployees(prev => [...prev, { ...form, id: `e${Date.now()}`, lastLogin: null, salesCount: null }])
    }
    setShowModal(false)
  }

  const handleDelete = (id) => setEmployees(prev => prev.filter(e => e.id !== id))

  const toggleStatus = (id) =>
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, status: e.status === 'active' ? 'inactive' : 'active' } : e))

  return (
    <div className="p-6 space-y-5 page-enter overflow-y-auto">

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Users,    label: 'Total Staff',    value: employees.length, color: 'text-gold',   bg: 'bg-gold/10'   },
          { icon: Shield,   label: 'Admins',         value: roleCounts.admin,   color: 'text-gold',   bg: 'bg-gold/10'   },
          { icon: UserCheck,label: 'Active',         value: employees.filter(e=>e.status==='active').length, color: 'text-jade', bg: 'bg-jade/10' },
          { icon: UserX,    label: 'Inactive',       value: employees.filter(e=>e.status==='inactive').length, color: 'text-coral', bg: 'bg-coral/10' },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <div key={label} className="card p-4 flex items-center gap-3 animate-fade-up" style={{ animationDelay: `${i*60}ms` }}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${bg}`}>
              <Icon size={16} className={color} />
            </div>
            <div>
              <p className={`font-display font-bold text-xl ${color}`}>{value}</p>
              <p className="text-xs" style={{ color: '#555570' }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {['all', 'admin', 'manager', 'cashier'].map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`text-xs px-3 py-1.5 rounded-lg border font-medium capitalize transition-all
                ${roleFilter === r
                  ? 'bg-gold/15 border-gold/40 text-gold-bright'
                  : 'border-line text-soft hover:border-gold/30 hover:text-text'}`}>
              {r === 'all' ? `All (${roleCounts.all})` : `${r.charAt(0).toUpperCase()+r.slice(1)} (${roleCounts[r]})`}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#555570' }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search employee..." className="input pl-8 h-8 text-xs w-44" />
          </div>
          <button onClick={openAdd} className="btn-gold flex items-center gap-1.5 h-8 px-3 text-xs rounded-lg">
            <Plus size={13} /> Add Employee
          </button>
        </div>
      </div>

      {/* Employee Table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: '#111118', borderBottom: '1px solid #2a2a38' }}>
              {['Employee', 'Role', 'Store', 'Status', 'Last Login', 'Sales', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                  style={{ color: '#555570' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp, i) => {
              const rc = ROLE_CONFIG[emp.role]
              const avatarColor = AVATAR_COLORS[i % AVATAR_COLORS.length]
              const lastLogin = emp.lastLogin
                ? new Date(emp.lastLogin).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
                : '—'
              return (
                <tr key={emp.id} className="border-b transition-colors hover:bg-float/50 animate-fade-up"
                  style={{ borderColor: '#1f1f28', animationDelay: `${i * 40}ms` }}>
                  {/* Name + Avatar */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-black font-bold text-xs flex-shrink-0 bg-gradient-to-br ${avatarColor}`}>
                        {initials(emp.name)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-text">{emp.name}</p>
                        <p className="text-xs" style={{ color: '#555570' }}>{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  {/* Role */}
                  <td className="px-4 py-3">
                    <span className={`badge border ${rc.bg} ${rc.color} ${rc.border} capitalize`}>{rc.label}</span>
                  </td>
                  {/* Store */}
                  <td className="px-4 py-3">
                    <p className="text-xs" style={{ color: '#9090aa' }}>
                      {emp.store.replace('NexusMart — ', '')}
                    </p>
                  </td>
                  {/* Status */}
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(emp.id)}
                      className={`badge flex items-center gap-1 cursor-pointer transition-all
                        ${emp.status === 'active' ? 'bg-jade/10 text-jade' : 'bg-coral/10 text-coral'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${emp.status === 'active' ? 'bg-jade' : 'bg-coral'}`} />
                      {emp.status === 'active' ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  {/* Last Login */}
                  <td className="px-4 py-3">
                    <p className="text-xs font-mono" style={{ color: '#555570' }}>{lastLogin}</p>
                  </td>
                  {/* Sales */}
                  <td className="px-4 py-3">
                    <p className="text-xs font-mono font-semibold text-text">
                      {emp.salesCount !== null ? emp.salesCount : '—'}
                    </p>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(emp)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center border transition-all hover:border-gold/40 hover:text-gold"
                        style={{ borderColor: '#2a2a38', color: '#555570', background: '#18181f' }}>
                        <Edit2 size={12} />
                      </button>
                      <button onClick={() => handleDelete(emp.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center border transition-all hover:border-coral/40 hover:text-coral"
                        style={{ borderColor: '#2a2a38', color: '#555570', background: '#18181f' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center py-12 gap-2">
            <Users size={32} className="text-muted opacity-40" />
            <p className="text-sm" style={{ color: '#555570' }}>No employees found</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}>
          <div className="card w-full max-w-md animate-fade-up" style={{ background: '#18181f' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#2a2a38' }}>
              <h3 className="font-display font-bold text-sm text-text">
                {editEmp ? 'Edit Employee' : 'Add New Employee'}
              </h3>
              <button onClick={() => setShowModal(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-float transition-colors text-xl"
                style={{ color: '#555570' }}>×</button>
            </div>
            <div className="p-5 space-y-3">
              {[
                { key: 'name',  label: 'Full Name',  type: 'text',  placeholder: 'Rahul Verma' },
                { key: 'email', label: 'Email',       type: 'email', placeholder: 'rahul@nexusmart.in' },
                { key: 'store', label: 'Store',       type: 'text',  placeholder: 'NexusMart — Koramangala' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#9090aa' }}>{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} value={form[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="input" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9090aa' }}>Role</label>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} className="input">
                  <option value="cashier">Cashier</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#9090aa' }}>Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 px-5 pb-5">
              <button onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
              <button onClick={handleSave} className="btn-gold flex-1">
                {editEmp ? 'Save Changes' : 'Add Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
