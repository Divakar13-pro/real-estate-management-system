import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { propertyService } from '../../services/propertyService';

export default function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  useEffect(() => {
    propertyService.adminGetUsers()
      .then(setUsers)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    await propertyService.adminDeleteUser(id);
    setUsers(u => u.filter(x => x.id !== id));
  };

  const handleRoleChange = async (id, newRole) => {
    const updated = await propertyService.adminUpdateRole(id, newRole);
    setUsers(u => u.map(x => x.id === id ? {...x, role: updated.role} : x));
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = { ADMIN:'tag-red', OWNER:'tag-gold', USER:'tag-blue' };

  const css = `
  .page-wrap { padding-top:var(--nav-h); min-height:100vh; }
  .page-inner { max-width:1100px; margin:0 auto; padding:2.5rem 2rem; }
  .page-hd { display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; }
  .page-hd h1 { font-size:26px; }
  .page-hd p  { font-size:13px; color:var(--muted); margin-top:4px; }
  .search-row { display:flex; gap:12px; margin-bottom:1.5rem; }
  .search-row input { max-width:360px; }
  .card { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); overflow:hidden; }
  table { width:100%; border-collapse:collapse; }
  th { text-align:left; font-size:11px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--dim); padding:14px 16px; border-bottom:1px solid var(--border); }
  tbody tr { border-bottom:1px solid rgba(201,168,76,0.06); transition:background .15s; }
  tbody tr:hover { background:rgba(201,168,76,0.03); }
  td { padding:13px 16px; font-size:13px; color:var(--text); vertical-align:middle; }
  .tag { display:inline-block; font-size:10px; letter-spacing:0.06em; text-transform:uppercase; padding:3px 10px; border-radius:2px; }
  .tag-green { background:rgba(76,175,128,0.12); color:var(--success); }
  .tag-gold  { background:rgba(201,168,76,0.12); color:var(--gold); }
  .tag-red   { background:rgba(224,80,80,0.1);   color:var(--danger); }
  .tag-blue  { background:rgba(91,155,213,0.12); color:var(--info); }
  .avatar { width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:500; flex-shrink:0; }
  .av-a { background:rgba(201,168,76,0.15); color:var(--gold); }
  .av-b { background:rgba(91,155,213,0.15); color:var(--info); }
  .av-c { background:rgba(76,175,128,0.15); color:var(--success); }
  .av-d { background:rgba(224,80,80,0.12);  color:var(--danger); }
  .user-cell { display:flex; align-items:center; gap:12px; }
  .user-email { font-size:11px; color:var(--dim); }
  .role-select {
    background:var(--dark4); border:1px solid var(--border);
    color:var(--text); font-size:12px; padding:5px 10px;
    border-radius:var(--r); cursor:pointer; width:auto;
  }
  .btn-del { background:rgba(224,80,80,0.1); border:1px solid rgba(224,80,80,0.25); color:var(--danger); font-size:12px; padding:5px 12px; border-radius:var(--r); transition:all .2s; }
  .btn-del:hover { background:rgba(224,80,80,0.2); }
  .empty { text-align:center; padding:3rem; color:var(--dim); }
  `;

  const avClasses = ['av-a','av-b','av-c','av-d'];

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="page-wrap">
        <div className="page-inner">
          <div className="page-hd">
            <div>
              <h1>User Management</h1>
              <p>{users.length} registered accounts</p>
            </div>
          </div>

          <div className="search-row">
            <input
              placeholder="Search by name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="card">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Change Role</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="empty">Loading users…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="5" className="empty">No users found</td></tr>
                ) : filtered.map((u, i) => {
                  const initials = u.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="user-cell">
                          <div className={`avatar ${avClasses[i % avClasses.length]}`}>{initials}</div>
                          <div>
                            <div>{u.name}</div>
                            <div className="user-email">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className={`tag ${roleBadge[u.role]}`}>{u.role}</span></td>
                      <td style={{color:'var(--muted)'}}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <select
                          className="role-select"
                          value={u.role}
                          onChange={e => handleRoleChange(u.id, e.target.value)}
                        >
                          <option value="USER">USER</option>
                          <option value="OWNER">OWNER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <button className="btn-del" onClick={() => handleDelete(u.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
