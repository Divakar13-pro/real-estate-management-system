import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import PropertyCard from '../../components/PropertyCard';
import { propertyService } from '../../services/propertyService';

export default function AdminProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filterType, setFilter]     = useState('ALL');

  useEffect(() => {
    propertyService.adminGetAll()
      .then(setProperties)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this property?')) return;
    await propertyService.adminDelete(id);
    setProperties(p => p.filter(x => x.id !== id));
  };

  const filtered = properties.filter(p => {
    const matchSearch = p.title?.toLowerCase().includes(search.toLowerCase()) ||
                        p.address?.toLowerCase().includes(search.toLowerCase());
    const matchType   = filterType === 'ALL' || p.type === filterType;
    return matchSearch && matchType;
  });

  const css = `
  .page-wrap { padding-top:var(--nav-h); min-height:100vh; }
  .page-inner { max-width:1200px; margin:0 auto; padding:2.5rem 2rem; }
  .page-hd { display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; }
  .page-hd h1 { font-size:26px; }
  .page-hd p  { font-size:13px; color:var(--muted); margin-top:4px; }
  .toolbar { display:flex; gap:12px; align-items:center; margin-bottom:1.5rem; flex-wrap:wrap; }
  .toolbar input { max-width:300px; }
  .filter-btn {
    background:var(--dark3); border:1px solid var(--border);
    color:var(--muted); padding:9px 16px; border-radius:var(--r);
    font-size:12px; transition:all .2s; letter-spacing:0.04em;
  }
  .filter-btn.on { border-color:var(--gold); color:var(--gold); background:rgba(201,168,76,0.07); }
  .filter-btn:hover { border-color:var(--border-h); color:var(--text); }
  .props-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
  .btn-del-sm {
    flex:1; background:rgba(224,80,80,0.1); border:1px solid rgba(224,80,80,0.25);
    color:var(--danger); font-size:12px; padding:8px;
    border-radius:var(--r); transition:all .2s;
  }
  .btn-del-sm:hover { background:rgba(224,80,80,0.2); }
  .empty-state { text-align:center; padding:4rem; color:var(--dim); grid-column:1/-1; }
  @media(max-width:900px){ .props-grid { grid-template-columns:repeat(2,1fr); } }
  @media(max-width:600px){ .props-grid { grid-template-columns:1fr; } }
  `;

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="page-wrap">
        <div className="page-inner">
          <div className="page-hd">
            <div>
              <h1>All Properties</h1>
              <p>{properties.length} total listings</p>
            </div>
          </div>

          <div className="toolbar">
            <input placeholder="Search by title or address…" value={search} onChange={e => setSearch(e.target.value)}/>
            {['ALL','RESIDENTIAL','COMMERCIAL','MIXED_USE'].map(t => (
              <button
                key={t}
                className={`filter-btn ${filterType===t?'on':''}`}
                onClick={() => setFilter(t)}
              >{t.replace('_',' ')}</button>
            ))}
          </div>

          <div className="props-grid">
            {loading ? (
              <div className="empty-state">Loading properties…</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">No properties found</div>
            ) : filtered.map(p => (
              <PropertyCard
                key={p.id}
                property={p}
                actions={
                  <button className="btn-del-sm" onClick={() => handleDelete(p.id)}>
                    🗑 Delete
                  </button>
                }
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
