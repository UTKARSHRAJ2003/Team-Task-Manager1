import { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const roleColor = { ADMIN: { bg: 'var(--accent-bg)', color: 'var(--accent2)' }, MEMBER: { bg: 'var(--bg3)', color: 'var(--text2)' } };

export default function Members() {
  const { user: me, isAdmin } = useAuth();
  const [users, setUsers]   = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = (q = '') => {
    const url = q ? `/users?search=${encodeURIComponent(q)}` : '/users';
    api.get(url).then(r => setUsers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user? This will remove all their data.')) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete user');
    }
  };

  const avatarColors = ['#7c6af7', '#22d3a0', '#4fa8f7', '#f6c94e', '#f25f5c', '#f09a4f'];
  const getColor = (id) => avatarColors[id % avatarColors.length];

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 80 }}>
      <span className="spinner" />
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="page-subtitle">{users.length} user{users.length !== 1 ? 's' : ''} in the workspace</p>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 24, position: 'relative' }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 16 }}>⌕</span>
        <input
          className="input-field"
          style={{ paddingLeft: 38, maxWidth: 360 }}
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Stats row */}
      <div className="grid-3" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Members', value: users.length, color: 'var(--accent)' },
          { label: 'Admins', value: users.filter(u => u.role === 'ADMIN').length, color: 'var(--yellow)' },
          { label: 'Regular Members', value: users.filter(u => u.role === 'MEMBER').length, color: 'var(--green)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Syne,sans-serif', color }}>{value}</div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Members grid */}
      {users.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 40px', color: 'var(--text2)' }}>
          No users found matching "{search}"
        </div>
      ) : (
        <div className="grid-3">
          {users.map(u => {
            const initials = u.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
            const color = getColor(u.id);
            const isMe = u.id === me?.id;
            const role = u.role || 'MEMBER';
            const rc = roleColor[role] || roleColor.MEMBER;

            return (
              <div key={u.id} className="card" style={{ position: 'relative' }}>
                {isMe && (
                  <span style={{ position: 'absolute', top: 14, right: 14, fontSize: 11, background: 'var(--accent-bg)', color: 'var(--accent2)', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>
                    You
                  </span>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%',
                    background: `${color}22`, border: `2px solid ${color}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700, color, flexShrink: 0,
                  }}>
                    {initials}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: 600, fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {u.name}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {u.email}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 100,
                    background: rc.bg, color: rc.color,
                  }}>
                    {role === 'ADMIN' ? '👑 Admin' : 'Member'}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                    {u.createdAt ? `Joined ${new Date(u.createdAt).toLocaleDateString('en', { month: 'short', year: 'numeric' })}` : ''}
                  </span>
                </div>

                {isAdmin && !isMe && (
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
                    onClick={() => deleteUser(u.id)}
                  >
                    Remove User
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
