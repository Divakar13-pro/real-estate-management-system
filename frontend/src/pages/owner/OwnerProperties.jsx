import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { propertyService } from '../../services/propertyService';

const css = `
.page-wrap { padding-top:var(--nav-h); min-height:100vh; }
.page-inner { max-width:1100px; margin:0 auto; padding:2.5rem 2rem; }
.page-hd { display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; }
.page-hd h1 { font-size:26px; }
.page-hd p  { font-size:13px; color:var(--muted); margin-top:4px; }
.btn-add { background:var(--gold); border:none; color:var(--dark); padding:9px 20px; border-radius:var(--r); font-size:13px; font-weight:500; letter-spacing:0.04em; text-decoration:none; }
.props-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; }
.prop-row {
  background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); overflow:hidden;
  transition:border-color .2s, transform .2s;
}
.prop-row:hover { border-color:var(--border-h); transform:translateY(-2px); }
.prop-img { height:160px; background:var(--dark4); display:flex; align-items:center; justify-content:center; font-size:30px; opacity:0.4; position:relative; }
.prop-img img { width:100%; height:100%; object-fit:cover; opacity:1; }
.type-badge { position:absolute; top:10px; left:10px; background:rgba(11,11,11,0.85); border:1px solid var(--border-h); color:var(--gold); font-size:10px; letter-spacing:0.1em; text-transform:uppercase; padding:3px 9px; border-radius:2px; }
.status-AVAILABLE   { position:absolute; top:10px; right:10px; background:rgba(76,175,128,0.14); color:var(--success); border:1px solid rgba(76,175,128,0.3); font-size:10px; letter-spacing:0.08em; text-transform:uppercase; padding:3px 9px; border-radius:2px; }
.status-OCCUPIED    { position:absolute; top:10px; right:10px; background:rgba(91,155,213,0.12); color:var(--info); border:1px solid rgba(91,155,213,0.25); font-size:10px; letter-spacing:0.08em; text-transform:uppercase; padding:3px 9px; border-radius:2px; }
.status-MAINTENANCE { position:absolute; top:10px; right:10px; background:rgba(201,168,76,0.1); color:var(--gold); border:1px solid var(--border-h); font-size:10px; letter-spacing:0.08em; text-transform:uppercase; padding:3px 9px; border-radius:2px; }
.prop-body { padding:1rem 1.1rem; }
.prop-title { font-family:'Playfair Display',serif; font-size:15px; margin-bottom:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.prop-addr  { font-size:12px; color:var(--muted); margin-bottom:8px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.prop-price { font-family:'Playfair Display',serif; font-size:18px; color:var(--gold); margin-bottom:10px; }
.prop-price small { font-family:'DM Sans',sans-serif; font-size:11px; color:var(--dim); }
.prop-actions { display:flex; gap:8px; }
.btn-edit { flex:1; text-align:center; background:var(--dark4); border:1px solid var(--border); color:var(--text); padding:7px; border-radius:var(--r); font-size:12px; text-decoration:none; transition:all .2s; }
.btn-edit:hover { border-color:var(--gold); color:var(--gold); opacity:1; }
.btn-del  { flex:1; background:rgba(224,80,80,0.08); border:1px solid rgba(224,80,80,0.22); color:var(--danger); padding:7px; border-radius:var(--r); font-size:12px; transition:all .2s; }
.btn-del:hover { background:rgba(224,80,80,0.18); }
.empty-state { grid-column:1/-1; text-align:center; padding:4rem; color:var(--dim); }
@media(max-width:900px){ .props-grid { grid-template-columns:repeat(2,1fr); } }
@media(max-width:580px){ .props-grid { grid-template-columns:1fr; } }
`;

export default function OwnerProperties() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    propertyService.getMyProperties()
      .then(setProperties).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property? This cannot be undone.')) return;
    await propertyService.delete(id);
    setProperties(p => p.filter(x => x.id !== id));
  };

  const typeEmoji = { RESIDENTIAL:'🏠', COMMERCIAL:'🏢', MIXED_USE:'🏬' };

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="page-wrap">
        <div className="page-inner">
          <div className="page-hd">
            <div>
              <h1>My Properties</h1>
              <p>{properties.length} total listings</p>
            </div>
            <Link to="/owner/properties/add" className="btn-add">+ Add Property</Link>
          </div>

          <div className="props-grid">
            {loading ? (
              <div className="empty-state">Loading your properties…</div>
            ) : properties.length === 0 ? (
              <div className="empty-state">
                <div style={{fontSize:'32px',marginBottom:'12px',opacity:0.3}}>🏠</div>
                <div>No properties yet.</div>
                <Link to="/owner/properties/add" style={{color:'var(--gold)',fontSize:'13px',marginTop:'8px',display:'inline-block'}}>Add your first listing →</Link>
              </div>
            ) : properties.map(p => (
              <div className="prop-row" key={p.id}>
                <div className="prop-img">
                  {p.imageUrls?.length > 0
                    ? <img src={`http://localhost:8080${p.imageUrls[0]}`} alt={p.title}/>
                    : <span>{typeEmoji[p.type] || '🏠'}</span>
                  }
                  <span className="type-badge">{p.type?.replace('_',' ')}</span>
                  <span className={`status-${p.status}`}>{p.status}</span>
                </div>
                <div className="prop-body">
                  <div className="prop-title">{p.title}</div>
                  <div className="prop-addr">📍 {p.address}</div>
                  <div className="prop-price">
                    ${Number(p.price).toLocaleString()}<small> /mo</small>
                  </div>
                  <div className="prop-actions">
                    <Link to={`/owner/properties/edit/${p.id}`} className="btn-edit">✏ Edit</Link>
                    <button className="btn-del" onClick={() => handleDelete(p.id)}>🗑 Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
