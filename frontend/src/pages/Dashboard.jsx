import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, color, icon }) => (
  <div className="card" style={{ textAlign: 'center', borderTop: `2px solid ${color}` }}>
    <div style={{ fontSize: 32, marginBottom: 4 }}>{icon}</div>
    <div style={{ fontSize: 36, fontWeight: 800, fontFamily: 'Syne,sans-serif', color }}>{value}</div>
    <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>{label}</div>
  </div>
);

const priorityDot = { LOW: '#9090b0', MEDIUM: '#f6c94e', HIGH: '#f09a4f', URGENT: '#f25f5c' };
const statusColors = { TODO: 'var(--text2)', IN_PROGRESS: 'var(--blue)', REVIEW: 'var(--yellow)', DONE: 'var(--green)' };
const statusLabel = { TODO: 'Todo', IN_PROGRESS: 'In Progress', REVIEW: 'Review', DONE: 'Done' };

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 80 }}>
      <span className="spinner" /> <span style={{ color: 'var(--text2)' }}>Loading dashboard…</span>
    </div>
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 className="page-title">{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-subtitle">Here's what's happening across your projects today.</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 32 }}>
        <StatCard label="Total Projects" value={data?.totalProjects ?? 0} color="var(--accent)" icon="◈" />
        <StatCard label="Active Tasks"   value={(data?.todoTasks ?? 0) + (data?.inProgressTasks ?? 0)} color="var(--blue)" icon="◎" />
        <StatCard label="Completed"      value={data?.doneTasks ?? 0} color="var(--green)" icon="✓" />
        <StatCard label="Overdue"        value={data?.overdueTasks ?? 0} color="var(--red)" icon="⚠" />
      </div>

      {/* Progress bar row */}
      {data?.totalTasks > 0 && (
        <div className="card" style={{ marginBottom: 32 }}>
          <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
            <h3 style={{ fontSize: 15 }}>Overall Progress</h3>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>{data.totalTasks} tasks total</span>
          </div>
          <div style={{ display: 'flex', height: 10, borderRadius: 10, overflow: 'hidden', gap: 2 }}>
            {[
              { key: 'todoTasks', color: 'var(--border2)' },
              { key: 'inProgressTasks', color: 'var(--blue)' },
              { key: 'reviewTasks', color: 'var(--yellow)' },
              { key: 'doneTasks', color: 'var(--green)' },
            ].map(({ key, color }) => {
              const pct = (data[key] / data.totalTasks) * 100;
              return pct > 0 ? (
                <div key={key} style={{ flex: pct, background: color, borderRadius: 10, transition: 'flex .5s' }} title={`${Math.round(pct)}%`} />
              ) : null;
            })}
          </div>
          <div className="flex gap-4" style={{ marginTop: 10, flexWrap: 'wrap' }}>
            {[['Todo', data?.todoTasks, 'var(--text3)'], ['In Progress', data?.inProgressTasks, 'var(--blue)'],
              ['Review', data?.reviewTasks, 'var(--yellow)'], ['Done', data?.doneTasks, 'var(--green)']].map(([lbl, val, clr]) => (
              <span key={lbl} style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: clr, display: 'inline-block' }} />
                {lbl}: <strong style={{ color: 'var(--text)' }}>{val}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Tasks */}
        <div className="card">
          <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>Recent Tasks</h3>
            <Link to="/tasks" style={{ fontSize: 13, color: 'var(--accent2)' }}>View all →</Link>
          </div>
          {data?.recentTasks?.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 14 }}>No tasks yet. Create a project and add tasks!</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data?.recentTasks?.map(task => (
              <div key={task.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--bg3)', borderRadius: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: priorityDot[task.priority], flexShrink: 0 }} />
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>{task.projectName}</div>
                </div>
                <span style={{ fontSize: 12, color: statusColors[task.status], whiteSpace: 'nowrap' }}>{statusLabel[task.status]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="card">
          <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>Recent Projects</h3>
            <Link to="/projects" style={{ fontSize: 13, color: 'var(--accent2)' }}>View all →</Link>
          </div>
          {data?.recentProjects?.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 14 }}>No projects yet. Create your first project!</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data?.recentProjects?.map(p => {
              const pct = p.totalTasks > 0 ? Math.round((p.doneTasks / p.totalTasks) * 100) : 0;
              return (
                <Link to={`/projects/${p.id}`} key={p.id}
                  style={{ display: 'block', padding: '10px 12px', background: 'var(--bg3)', borderRadius: 8, textDecoration: 'none' }}>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</span>
                    <span style={{ fontSize: 12, color: 'var(--text2)' }}>{pct}%</span>
                  </div>
                  <div style={{ marginTop: 6, height: 4, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)', borderRadius: 4, transition: 'width .5s' }} />
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{p.doneTasks}/{p.totalTasks} tasks · {p.memberCount} members</div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
