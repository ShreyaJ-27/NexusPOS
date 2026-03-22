import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Eye, EyeOff, Loader2 } from 'lucide-react'
import { loginUser } from '../services/api'
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const navigate = useNavigate()
  const login    = useAuthStore(s => s.login)

  const [form, setForm]       = useState({ email: '', password: '' })
  const [show, setShow]       = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginUser(form)
      const { token, _id, name, email, role } = res.data
      login({ _id, name, email, role }, token)
      navigate(role === 'admin' ? '/' : '/')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (role) => {
    if (role === 'admin')   setForm({ email: 'admin@nexusmart.in',   password: 'admin123'   })
    if (role === 'cashier') setForm({ email: 'cashier@nexusmart.in', password: 'cashier123' })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'var(--color-bg)' }}>
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-purple-base flex items-center justify-center shadow-glow-purple mb-3">
            <Zap size={22} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl" style={{ color: 'var(--color-text)' }}>
            Nexus<span className="text-purple-glow">POS</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-muted)' }}>Email</label>
              <input
                type="email" required autoFocus
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="you@nexusmart.in"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-muted)' }}>Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} required
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pr-10"
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--color-muted)' }}>
                  {show ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs text-accent-red px-3 py-2 rounded-lg"
                style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}>
                {error}
              </p>
            )}

            <button type="submit" disabled={loading}
              className="w-full btn-primary py-3 rounded-xl font-display font-semibold flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={15} className="animate-spin"/>Signing in...</> : 'Sign In'}
            </button>
          </form>

          {/* Demo buttons */}
          <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <p className="text-xs text-center mb-3" style={{ color: 'var(--color-muted)' }}>Quick demo login</p>
            <div className="grid grid-cols-2 gap-2">
              {['admin', 'cashier'].map(role => (
                <button key={role} onClick={() => fillDemo(role)}
                  className="py-2 rounded-lg text-xs font-medium capitalize transition-all border hover:border-purple-dim/50"
                  style={{ background: 'var(--color-panel)', borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}>
                  {role === 'admin' ? '👑 Admin' : '🧾 Cashier'}
                </button>
              ))}
            </div>
            <p className="text-xs text-center mt-2" style={{ color: 'var(--color-muted)', opacity: 0.5 }}>
              Run <code className="font-mono">npm run seed</code> in backend first
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
