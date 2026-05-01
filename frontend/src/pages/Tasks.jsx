import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const STATUS_LABELS  = { TODO: 'Todo', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done' };
const STATUS_COLORS  = { TODO: 'badge-todo', IN_PROGRESS: 'badge-in_progress', REVIEW: 'badge-review', DONE: 'badge-done' };
const PRIORITY_COLORS = { LOW: 'var(--text3)', MEDIUM: 'var(--yellow)', HIGH: '#f09a4f', URGENT: 'var(--red)' };

export default function Tasks() {
  const [tasks, setTasks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('ALL');
  const [priority, setPriority] = useState('ALL');

  useEffect(() => {
    api.get('/tasks/my').then(r => setTasks(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = tasks.filter(t => {
    const statusOk   = filter   === 'ALL' || t.status   === filter;
    const priorityOk = priority === 'ALL' || t.priority === priority;
    return statusOk && priorityOk;
  });

  const counts = {
    ALL: tasks.length,
    TODO: tasks.filter(t => t.status === 'TODO').length,
    IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    REVIEW: tasks.filter(t => t.status === 'REVIEW').length,
    DONE: tasks.filter(t => t.status === 'DONE').length,
  };

  const updateStatus = async (taskId, newStatus) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === taskId ? data : t));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  };

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 80 }}>
      <span className="spinner" /> <span style={{ color: 'var(--text2)' }}>Loading tasks…</span>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">Tasks assigned to you across all projects</p>
        </div>
      </div>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap' }}>
        {Object.entries({ ALL: 'All', TODO: 'Todo', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done' }).map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} style={{
            padding: '6px 14px', borderRadius: 100, fontSize: 13, fontWeight: filter === k ? 600 : 400,
            background: filter === k ? 'var(--accent)' : 'var(--bg3)',
            color: filter === k ? '#fff' : 'var(--text2)',
            border: filter === k ? 'none' : '1px solid var(--border)',
            transition: 'all .15s',
          }}>
            {label} <span style={{ opacity: .7, marginLeft: 4 }}>({counts[k]})</span>
          </button>
        ))}

        {/* Priority filter */}
        <select value={priority} onChange={e => setPriority(e.target.value)}
          style={{ marginLeft: 'auto', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', color: 'var(--text)', fontSize: 13 }}>
          <option value="ALL">All Priorities</option>
          {['URGENT','HIGH','MEDIUM','LOW'].map(p => <option key={p}>{p}</option>)}
        </select>
      </div>

      {/* Tasks */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>◎</div>
          <h3 style={{ marginBottom: 8 }}>
            {tasks.length === 0 ? 'No tasks assigned yet' : 'No tasks match your filters'}
          </h3>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>
            {tasks.length === 0
              ? 'Ask a project admin to assign tasks to you.'
              : 'Try changing the filter or priority.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(task => (
            <div key={task.id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              {/* Priority indicator */}
              <div style={{ width: 4, height: 48, borderRadius: 4, background: PRIORITY_COLORS[task.priority], flexShrink: 0 }} />

              {/* Main info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{task.title}</span>
                  {task.overdue && (
                    <span style={{ fontSize: 11, background: 'var(--red-bg)', color: 'var(--red)', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>OVERDUE</span>
                  )}
                </div>
                {task.description && (
                  <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 4, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {task.description}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text2)' }}>
                  <Link to={`/projects/${task.projectId}`} style={{ color: 'var(--accent2)', fontWeight: 500 }}>
                    ◈ {task.projectName}
                  </Link>
                  {task.deadline && (
                    <span style={{ color: task.overdue ? 'var(--red)' : 'var(--text2)' }}>
                      📅 {new Date(task.deadline).toLocaleDateString()}
                    </span>
                  )}
                  <span style={{ color: PRIORITY_COLORS[task.priority] }}>⬆ {task.priority}</span>
                </div>
              </div>

              {/* Status changer */}
              <div style={{ flexShrink: 0 }}>
                <select
                  value={task.status}
                  onChange={e => updateStatus(task.id, e.target.value)}
                  style={{
                    background: 'var(--bg3)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: '6px 12px',
                    color: 'var(--text)',
                    fontSize: 13,
                    cursor: 'pointer',
                  }}>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Overdue section */}
      {tasks.some(t => t.overdue) && filter === 'ALL' && (
        <div style={{ marginTop: 32 }}>
          <h3 style={{ fontSize: 16, color: 'var(--red)', marginBottom: 12 }}>
            ⚠ {tasks.filter(t => t.overdue).length} Overdue Task{tasks.filter(t => t.overdue).length !== 1 ? 's' : ''}
          </h3>
          <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(242,95,92,.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: 'var(--text2)' }}>
            You have overdue tasks. Update their deadlines or mark them as done to clear this warning.
          </div>
        </div>
      )}
    </div>
  );
}
