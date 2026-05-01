import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLS = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];
const STATUS_LABELS = { TODO: 'Todo', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done' };
const STATUS_COLORS = { TODO: 'var(--text3)', IN_PROGRESS: 'var(--blue)', REVIEW: 'var(--yellow)', DONE: 'var(--green)' };
const PRIORITY_COLORS = { LOW: 'var(--text3)', MEDIUM: 'var(--yellow)', HIGH: '#f09a4f', URGENT: 'var(--red)' };

function TaskModal({ task, projectId, members, onClose, onSaved }) {
  const { user } = useAuth();
  const isEdit = !!task;
  const [form, setForm] = useState(isEdit ? {
    title: task.title, description: task.description || '',
    status: task.status, priority: task.priority,
    assigneeId: task.assignee?.id || '', deadline: task.deadline || ''
  } : { title: '', description: '', priority: 'MEDIUM', assigneeId: '', deadline: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const payload = { ...form, assigneeId: form.assigneeId || null, deadline: form.deadline || null };
      let data;
      if (isEdit) {
        ({ data } = await api.put(`/tasks/${task.id}`, payload));
      } else {
        ({ data } = await api.post(`/projects/${projectId}/tasks`, payload));
      }
      onSaved(data, isEdit);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.title || 'Failed to save task');
    } finally { setLoading(false); }
  };

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Task' : 'New Task'}</h2>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>
        {error && <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(242,95,92,.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 14, color: 'var(--red)' }}>{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="label">Title *</label>
            <input className="input-field" value={form.title} onChange={set('title')} placeholder="Task title" required />
          </div>
          <div className="form-group">
            <label className="label">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={set('description')}
              placeholder="Details…" style={{ resize: 'vertical' }} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="label">Priority</label>
              <select className="input-field" value={form.priority} onChange={set('priority')}>
                {['LOW','MEDIUM','HIGH','URGENT'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            {isEdit && (
              <div className="form-group">
                <label className="label">Status</label>
                <select className="input-field" value={form.status} onChange={set('status')}>
                  {STATUS_COLS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="label">Assign to</label>
              <select className="input-field" value={form.assigneeId} onChange={set('assigneeId')}>
                <option value="">Unassigned</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Deadline</label>
              <input className="input-field" type="date" value={form.deadline} onChange={set('deadline')} />
            </div>
          </div>
          <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : (isEdit ? 'Save Changes' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddMemberModal({ projectId, onClose, onAdded }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(null);

  const search = async (q) => {
    setQuery(q);
    if (q.length < 2) { setResults([]); return; }
    try {
      const { data } = await api.get(`/users?search=${q}`);
      setResults(data);
    } catch {}
  };

  const add = async (userId) => {
    setAdding(userId);
    try {
      await api.post(`/projects/${projectId}/members`, { userId, role: 'MEMBER' });
      onAdded();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add member');
    } finally { setAdding(null); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2>Add Member</h2>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="form-group">
          <label className="label">Search by name or email</label>
          <input className="input-field" placeholder="Type to search users…" value={query} onChange={e => search(e.target.value)} autoFocus />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {results.map(u => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg3)', borderRadius: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--accent2)', flexShrink: 0 }}>
                {u.name.slice(0,2).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>{u.email}</div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => add(u.id)} disabled={adding === u.id}>
                {adding === u.id ? '…' : 'Add'}
              </button>
            </div>
          ))}
          {query.length >= 2 && results.length === 0 && (
            <p style={{ color: 'var(--text3)', fontSize: 14, textAlign: 'center', padding: '20px 0' }}>No users found</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [project, setProject]   = useState(null);
  const [tasks, setTasks]       = useState([]);
  const [members, setMembers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('board');
  const [taskModal, setTaskModal] = useState(null); // null | 'create' | task object
  const [addMember, setAddMember] = useState(false);

  const load = async () => {
    try {
      const [pRes, tRes, mRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/tasks`),
        api.get(`/projects/${id}/members`)
      ]);
      setProject(pRes.data); setTasks(tRes.data); setMembers(mRes.data);
    } catch { navigate('/projects'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const removeMember = async (memberId) => {
    if (!confirm('Remove this member?')) return;
    await api.delete(`/projects/${id}/members/${memberId}`);
    setMembers(prev => prev.filter(m => m.id !== memberId));
  };

  const deleteProject = async () => {
    if (!confirm(`Delete project "${project.name}"? This cannot be undone.`)) return;
    await api.delete(`/projects/${id}`);
    navigate('/projects');
  };

  const onTaskSaved = (saved, isEdit) => {
    if (isEdit) setTasks(prev => prev.map(t => t.id === saved.id ? saved : t));
    else setTasks(prev => [...prev, saved]);
  };

  const isOwner = project?.owner?.id === user?.id;
  const canManage = isOwner || isAdmin;

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 80 }}>
      <span className="spinner" />
    </div>
  );

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <button onClick={() => navigate('/projects')} style={{ background: 'none', color: 'var(--text2)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          ← Back to Projects
        </button>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3" style={{ marginBottom: 4 }}>
              <h1 style={{ fontSize: 26, fontFamily: 'Syne,sans-serif', fontWeight: 700 }}>{project.name}</h1>
              <span className={`badge badge-${project.status.toLowerCase()}`}>{project.status}</span>
            </div>
            {project.description && <p style={{ color: 'var(--text2)', fontSize: 14 }}>{project.description}</p>}
            <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 13, color: 'var(--text2)' }}>
              <span>👤 {project.owner.name}</span>
              <span>👥 {project.memberCount} members</span>
              {project.deadline && <span>📅 {new Date(project.deadline).toLocaleDateString()}</span>}
              <span>✓ {project.doneTasks}/{project.totalTasks} done</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={() => setTaskModal('create')}>+ Add Task</button>
            {canManage && <button className="btn btn-danger btn-sm" onClick={deleteProject}>Delete</button>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {['board', 'list', 'members'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: 'none', color: tab === t ? 'var(--accent2)' : 'var(--text2)',
            padding: '8px 16px', borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
            fontSize: 14, fontWeight: tab === t ? 600 : 400, textTransform: 'capitalize', transition: 'all .15s'
          }}>{t === 'board' ? 'Kanban Board' : t === 'list' ? 'List View' : 'Members'}</button>
        ))}
      </div>

      {/* Board View */}
      {tab === 'board' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, overflowX: 'auto' }}>
          {STATUS_COLS.map(status => {
            const col = tasks.filter(t => t.status === status);
            return (
              <div key={status} style={{ background: 'var(--bg2)', borderRadius: 12, padding: 16, minHeight: 200 }}>
                <div className="flex items-center gap-2" style={{ marginBottom: 12 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLORS[status] }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: STATUS_COLORS[status] }}>{STATUS_LABELS[status]}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 12, background: 'var(--bg3)', padding: '2px 8px', borderRadius: 100, color: 'var(--text2)' }}>{col.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {col.map(task => (
                    <div key={task.id} className="card" style={{ padding: 12, cursor: 'pointer' }}
                      onClick={() => setTaskModal(task)}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.4 }}>{task.title}</span>
                        <span style={{ fontSize: 11, color: PRIORITY_COLORS[task.priority], fontWeight: 600, flexShrink: 0 }}>{task.priority}</span>
                      </div>
                      {task.assignee && (
                        <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--accent-bg)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'var(--accent2)' }}>
                            {task.assignee.name.slice(0,2).toUpperCase()}
                          </span>
                          {task.assignee.name.split(' ')[0]}
                        </div>
                      )}
                      {task.deadline && (
                        <div style={{ fontSize: 11, color: task.overdue ? 'var(--red)' : 'var(--text3)', marginTop: 4 }}>
                          📅 {new Date(task.deadline).toLocaleDateString()}
                          {task.overdue && ' • Overdue'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {tab === 'list' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {tasks.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text2)' }}>No tasks yet. Click "+ Add Task" to create one.</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Title', 'Status', 'Priority', 'Assignee', 'Deadline', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text2)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tasks.map((task, i) => (
                  <tr key={task.id} style={{ borderBottom: i < tasks.length-1 ? '1px solid var(--border)' : 'none', transition: 'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 16px', fontSize: 14 }}>
                      <span style={{ fontWeight: 500 }}>{task.title}</span>
                      {task.description && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{task.description.slice(0,60)}{task.description.length > 60 ? '…' : ''}</div>}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span className={`badge badge-${task.status.toLowerCase()}`}>{STATUS_LABELS[task.status]}</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: PRIORITY_COLORS[task.priority], fontWeight: 500 }}>{task.priority}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text2)' }}>{task.assignee?.name || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: task.overdue ? 'var(--red)' : 'var(--text2)' }}>
                      {task.deadline ? new Date(task.deadline).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => setTaskModal(task)}>Edit</button>
                        {canManage && <button className="btn btn-danger btn-sm" onClick={() => deleteTask(task.id)}>✕</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Members tab */}
      {tab === 'members' && (
        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>{members.length} member{members.length !== 1 ? 's' : ''}</h3>
            {canManage && <button className="btn btn-primary btn-sm" onClick={() => setAddMember(true)}>+ Add Member</button>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {members.map(m => (
              <div key={m.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-bg)', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: 'var(--accent2)', flexShrink: 0 }}>
                  {m.name.slice(0,2).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{m.name} {m.id === project.owner.id && '👑'}</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>{m.email}</div>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text2)', marginRight: 8 }}>{m.role}</span>
                {canManage && m.id !== project.owner.id && (
                  <button className="btn btn-danger btn-sm" onClick={() => removeMember(m.id)}>Remove</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {taskModal && (
        <TaskModal
          task={taskModal === 'create' ? null : taskModal}
          projectId={id}
          members={members}
          onClose={() => setTaskModal(null)}
          onSaved={onTaskSaved}
        />
      )}
      {addMember && (
        <AddMemberModal projectId={id} onClose={() => setAddMember(false)} onAdded={load} />
      )}
    </div>
  );
}
