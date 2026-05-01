import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const statusColors = { ACTIVE: 'badge-active', COMPLETED: 'badge-completed', ARCHIVED: 'badge-archived' };

function CreateProjectModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '', deadline: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const payload = { ...form, deadline: form.deadline || null };
      const { data } = await api.post('/projects', payload);
      onCreated(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.name || 'Failed to create project');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>New Project</h2>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>
        {error && <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(242,95,92,.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 14, color: 'var(--red)' }}>{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="label">Project Name *</label>
            <input className="input-field" placeholder="e.g. Website Redesign" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="label">Description</label>
            <textarea className="input-field" rows={3} placeholder="What's this project about?"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              style={{ resize: 'vertical' }} />
          </div>
          <div className="form-group">
            <label className="label">Deadline (optional)</label>
            <input className="input-field" type="date" value={form.deadline}
              onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} />
          </div>
          <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 80 }}>
      <span className="spinner" /> <span style={{ color: 'var(--text2)' }}>Loading projects…</span>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ New Project</button>
      </div>

      {projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>◈</div>
          <h3 style={{ marginBottom: 8 }}>No projects yet</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 24 }}>Create your first project to start organizing tasks.</p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create Project</button>
        </div>
      ) : (
        <div className="grid-3">
          {projects.map(p => {
            const pct = p.totalTasks > 0 ? Math.round((p.doneTasks / p.totalTasks) * 100) : 0;
            const isOverdue = p.deadline && new Date(p.deadline) < new Date() && p.status === 'ACTIVE';
            return (
              <Link to={`/projects/${p.id}`} key={p.id} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ cursor: 'pointer', height: '100%' }}>
                  <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
                    <span className={`badge ${statusColors[p.status]}`}>{p.status}</span>
                    {isOverdue && <span className="badge" style={{ background: 'var(--red-bg)', color: 'var(--red)' }}>Overdue</span>}
                  </div>
                  <h3 style={{ fontSize: 17, marginBottom: 6 }}>{p.name}</h3>
                  {p.description && (
                    <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 12, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {p.description}
                    </p>
                  )}

                  <div style={{ marginTop: 'auto' }}>
                    <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{p.doneTasks}/{p.totalTasks} tasks</span>
                      <span style={{ fontSize: 12, color: 'var(--accent2)', fontWeight: 600 }}>{pct}%</span>
                    </div>
                    <div style={{ height: 4, background: 'var(--bg3)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)', borderRadius: 4 }} />
                    </div>
                    <div className="flex items-center justify-between" style={{ marginTop: 12 }}>
                      <span style={{ fontSize: 12, color: 'var(--text2)' }}>👥 {p.memberCount} member{p.memberCount !== 1 ? 's' : ''}</span>
                      {p.deadline && <span style={{ fontSize: 12, color: isOverdue ? 'var(--red)' : 'var(--text2)' }}>📅 {new Date(p.deadline).toLocaleDateString()}</span>}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreated={p => setProjects(prev => [p, ...prev])}
        />
      )}
    </div>
  );
}
