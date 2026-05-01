import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'MEMBER' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/signup', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.email || 'Signup failed.');
    } finally { setLoading(false); }
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: 20 }}>
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '15%', right: '15%', width: 350, height: 350, background: 'radial-gradient(circle, rgba(124,106,247,.08) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, background: 'var(--accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, fontFamily: 'Syne,sans-serif' }}>T</div>
            <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 24 }}>TaskFlow</span>
          </div>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>Create your workspace account</p>
        </div>

        <div className="card" style={{ boxShadow: 'var(--shadow-lg)' }}>
          <h2 style={{ marginBottom: 24, fontSize: 22 }}>Get started</h2>

          {error && (
            <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(242,95,92,.25)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 14, color: 'var(--red)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Full name</label>
              <input className="input-field" placeholder="Jane Smith"
                value={form.name} onChange={set('name')} required />
            </div>
            <div className="form-group">
              <label className="label">Email address</label>
              <input className="input-field" type="email" placeholder="jane@company.com"
                value={form.email} onChange={set('email')} required />
            </div>
            <div className="form-group">
              <label className="label">Password</label>
              <input className="input-field" type="password" placeholder="Min. 6 characters"
                value={form.password} onChange={set('password')} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="label">Role</label>
              <select className="input-field" value={form.role} onChange={set('role')}>
                <option value="MEMBER">Member — view & work on tasks</option>
                <option value="ADMIN">Admin — full project control</option>
              </select>
            </div>

            <button className="btn btn-primary w-full" type="submit" disabled={loading}
              style={{ justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}>
              {loading ? <span className="spinner" style={{ width: 18, height: 18 }} /> : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text2)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent2)', fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
