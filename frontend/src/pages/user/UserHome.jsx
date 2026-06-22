import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import PropertyCard from '../../components/PropertyCard';
import { propertyService } from '../../services/propertyService';

const css = `
.browse-shell { padding-top:var(--nav-h); min-height:100vh; }

/* Hero banner */
.browse-hero {
  background:var(--dark2); border-bottom:1px solid var(--border);
  padding:3rem 2rem; text-align:center; position:relative; overflow:hidden;
}
.browse-hero::before {
  content:''; position:absolute; top:-80px; left:50%; transform:translateX(-50%);
  width:600px; height:400px;
  background:radial-gradient(circle,rgba(201,168,76,0.06) 0%,transparent 65%);
  pointer-events:none;
}
.browse-hero h1 { font-size:36px; margin-bottom:8px; position:relative; z-index:1; }
.browse-hero h1 em { font-style:italic; color:var(--gold); }
.browse-hero p  { font-size:14px; color:var(--muted); margin-bottom:2rem; position:relative; z-index:1; }

/* Search bar */
.search-bar {
  max-width:640px; margin:0 auto; display:flex; gap:10px;
  position:relative; z-index:1;
}
.search-bar input { flex:1; padding:12px 16px; font-size:14px; }
.btn-search {
  background:var(--gold); border:none; color:var(--dark);
  padding:12px 24px; border-radius:var(--r); font-size:13px; font-weight:500;
  letter-spacing:0.04em; transition:all .2s; white-space:nowrap;
}
.btn-search:hover { background:#dbb95c; }

/* Filters */
.filter-bar {
  max-width:1200px; margin:0 auto;
  display:flex; gap:10px; padding:1.5rem 2rem 0;
  flex-wrap:wrap; align-items:center;
}
.filter-label { font-size:12px; color:var(--dim); letter-spacing:0.06em; }
.filter-chip {
  background:var(--dark3); border:1px solid var(--border);
  color:var(--muted); padding:7px 16px; border-radius:20px;
  font-size:12px; transition:all .2s; letter-spacing:0.03em;
}
.filter-chip:hover { border-color:var(--border-h); color:var(--text); }
.filter-chip.on { border-color:var(--gold); color:var(--gold); background:rgba(201,168,76,0.07); }

/* Results */
.results-wrap { max-width:1200px; margin:0 auto; padding:1.5rem 2rem 3rem; }
.results-meta { font-size:13px; color:var(--muted); margin-bottom:1.2rem; }
.results-meta span { color:var(--gold); }
.props-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
.empty-state { grid-column:1/-1; text-align:center; padding:5rem; color:var(--dim); }
.empty-state div:first-child { font-size:40px; margin-bottom:12px; opacity:0.3; }

@media(max-width:960px){ .props-grid { grid-template-columns:repeat(2,1fr); } }
@media(max-width:580px){ .props-grid { grid-template-columns:1fr; } .search-bar { flex-direction:column; } }
`;

export default function UserHome() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [query, setQuery]       = useState('');
  const [typeFilter, setType]   = useState('ALL');
  const [statusFilter, setStatus] = useState('ALL');

  useEffect(() => {
    propertyService.getAll()
      .then(setProperties).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleSearch = () => setQuery(search);

  const filtered = properties.filter(p => {
    const matchQ = !query ||
      p.title?.toLowerCase().includes(query.toLowerCase()) ||
      p.address?.toLowerCase().includes(query.toLowerCase()) ||
      p.ownerName?.toLowerCase().includes(query.toLowerCase());
    const matchT = typeFilter === 'ALL' || p.type === typeFilter;
    const matchS = statusFilter === 'ALL' || p.status === statusFilter;
    return matchQ && matchT && matchS;
  });

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="browse-shell">

        {/* Hero */}
        <div className="browse-hero">
          <h1>Find your next <em>property</em></h1>
          <p>Browse {properties.length} listings across residential and commercial real estate</p>
          <div className="search-bar">
            <input
              placeholder="Search by name, address, or owner…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn-search" onClick={handleSearch}>Search</button>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-bar">
          <span className="filter-label">Type:</span>
          {['ALL','RESIDENTIAL','COMMERCIAL','MIXED_USE'].map(t => (
            <button key={t} className={`filter-chip ${typeFilter===t?'on':''}`} onClick={() => setType(t)}>
              {t.replace('_',' ')}
            </button>
          ))}
          <span className="filter-label" style={{marginLeft:'8px'}}>Status:</span>
          {['ALL','AVAILABLE','OCCUPIED'].map(s => (
            <button key={s} className={`filter-chip ${statusFilter===s?'on':''}`} onClick={() => setStatus(s)}>
              {s}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="results-wrap">
          <div className="results-meta">
            Showing <span>{filtered.length}</span> of {properties.length} properties
            {query && <> · Results for "<span>{query}</span>"</>}
          </div>

          <div className="props-grid">
            {loading ? (
              <div className="empty-state">
                <div>⏳</div>
                <div>Loading properties…</div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div>🔍</div>
                <div>No properties match your search.</div>
              </div>
            ) : filtered.map(p => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
