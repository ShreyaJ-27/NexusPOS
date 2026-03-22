import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Eye, EyeOff, Loader2, Shield } from 'lucide-react'
import { loginAdmin } from '../services/api'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({ email: 'admin@nexusmart.in', password: 'admin123' })
  const [show, setShow]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginAdmin(form)
      const { token, role } = res.data
      if (role !== 'admin') { setError('Admin access required.'); setLoading(false); return }
      localStorage.setItem('admin-token', token)
      localStorage.setItem('admin-user', JSON.stringify(res.data))
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0a0a0f' }}>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
            style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)' }}>
            <Zap size={22} className="text-black" />
          </div>
          <h1 className="font-display font-bold text-2xl text-text">
            Nexus<span style={{ color: '#f59e0b' }}>Admin</span>
          </h1>
          <div className="flex items-center gap-1.5 mt-1">
            <Shield size={12} style={{ color: '#555570' }} />
            <p className="text-sm" style={{ color: '#555570' }}>Administrator access only</p>
          </div>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#9090aa' }}>Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="admin@nexusmart.in" className="input" autoFocus />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#9090aa' }}>Password</label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••" className="input pr-10" />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#555570' }}>
                  {show ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>
            </div>
            {error && (
              <p className="text-xs px-3 py-2 rounded-lg text-coral"
                style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)' }}>
                {error}
              </p>
            )}
            <button type="submit" disabled={loading}
              className="btn-gold w-full py-3 rounded-xl font-display font-semibold flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={15} className="animate-spin"/>Signing in...</> : 'Sign In as Admin'}
            </button>
          </form>
          <p className="text-xs text-center mt-4" style={{ color: '#555570' }}>
            Default: admin@nexusmart.in / admin123<br />
            Run <code className="font-mono">npm run seed</code> in backend first
          </p>
        </div>
      </div>
    </div>
  )
}
