import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { propertyService } from '../../services/propertyService';
import { useAuth } from '../../context/AuthContext';

const css = `
.dash-shell { padding-top:var(--nav-h); min-height:100vh; }
.dash-inner { max-width:1200px; margin:0 auto; padding:2.5rem 2rem; }
.dash-topbar { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:2rem; }
.dash-topbar h1 { font-size:28px; }
.dash-topbar p  { font-size:13px; color:var(--muted); margin-top:4px; }
.metrics { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:2.5rem; }
.metric {
  background:var(--dark3); border:1px solid var(--border);
  border-radius:var(--r-lg); padding:1.4rem 1.5rem; position:relative; overflow:hidden;
}
.metric::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:var(--gold); opacity:0.4;
}
.metric.accent::before { opacity:1; }
.metric-lbl { font-size:11px; color:var(--muted); letter-spacing:0.1em; text-transform:uppercase; margin-bottom:10px; }
.metric-val { font-family:'Playfair Display',serif; font-size:32px; font-weight:500; line-height:1; }
.metric-sub { font-size:12px; color:var(--dim); margin-top:8px; }

.grid-2 { display:grid; grid-template-columns:1fr 320px; gap:20px; }
.card { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); overflow:hidden; }
.card-hd {
  padding:1.1rem 1.4rem; border-bottom:1px solid var(--border);
  display:flex; align-items:center; justify-content:space-between;
}
.card-title { font-family:'Playfair Display',serif; font-size:15px; font-weight:500; }
.card-bd { padding:1.2rem 1.4rem; }

.table-wrap { overflow-x:auto; }
table { width:100%; border-collapse:collapse; }
th { text-align:left; font-size:11px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--dim); padding:0 14px 12px; }
tbody tr { border-bottom:1px solid rgba(201,168,76,0.06); transition:background .15s; }
tbody tr:hover { background:rgba(201,168,76,0.03); }
td { padding:12px 14px; font-size:13px; color:var(--text); vertical-align:middle; }
.tag { display:inline-block; font-size:10px; letter-spacing:0.06em; text-transform:uppercase; padding:3px 10px; border-radius:2px; }
.tag-green { background:rgba(76,175,128,0.12); color:var(--success); }
.tag-gold  { background:rgba(201,168,76,0.12); color:var(--gold); }
.tag-red   { background:rgba(224,80,80,0.1);   color:var(--danger); }
.tag-blue  { background:rgba(91,155,213,0.12); color:var(--info); }

.bar-wrap { height:3px; background:var(--dark4); border-radius:2px; }
.bar-fill { height:3px; background:var(--gold); border-radius:2px; }

.activity-item { display:flex; align-items:flex-start; gap:10px; padding:11px 0; border-bottom:1px solid rgba(201,168,76,0.06); }
.activity-item:last-child { border-bottom:none; }
.act-dot { width:8px; height:8px; border-radius:50%; margin-top:5px; flex-shrink:0; }
.act-dot.gold  { background:var(--gold); }
.act-dot.green { background:var(--success); }
.act-dot.blue  { background:var(--info); }
.act-dot.red   { background:var(--danger); }
.act-text { font-size:13px; }
.act-time { font-size:11px; color:var(--dim); margin-top:2px; }

@media(max-width:1000px) {
  .metrics { grid-template-columns:repeat(2,1fr); }
  .grid-2  { grid-template-columns:1fr; }
}
`;

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalUsers:0, totalProperties:0, totalOwners:0, totalRegularUsers:0 });
  const [properties, setProperties] = useState([]);

  useEffect(() => {
    propertyService.adminGetStats().then(setStats).catch(() => {});
    propertyService.adminGetAll().then(setProperties).catch(() => {});
  }, []);

  const recentProps = properties.slice(0,5);

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="dash-shell">
        <div className="dash-inner">
          <div className="dash-topbar">
            <div>
              <h1>Admin Dashboard</h1>
              <p>Welcome back, {user?.name} — Full system overview</p>
            </div>
            <span style={{fontSize:'12px',color:'var(--dim)'}}>
              {new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
            </span>
          </div>

          {/* Metrics */}
          <div className="metrics">
            <div className="metric accent">
              <div className="metric-lbl">Total Properties</div>
              <div className="metric-val">{stats.totalProperties}</div>
              <div className="metric-sub">Across all owners</div>
            </div>
            <div className="metric">
              <div className="metric-lbl">Total Users</div>
              <div className="metric-val">{stats.totalUsers}</div>
              <div className="metric-sub">Registered accounts</div>
            </div>
            <div className="metric">
              <div className="metric-lbl">Property Owners</div>
              <div className="metric-val">{stats.totalOwners}</div>
              <div className="metric-sub">Active landlords</div>
            </div>
            <div className="metric">
              <div className="metric-lbl">Regular Users</div>
              <div className="metric-val">{stats.totalRegularUsers}</div>
              <div className="metric-sub">Browsing listings</div>
            </div>
          </div>

          <div className="grid-2">
            {/* Recent Properties */}
            <div className="card">
              <div className="card-hd">
                <span className="card-title">Recent Listings</span>
                <a href="/admin/properties" style={{fontSize:'12px',color:'var(--gold)'}}>View all →</a>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentProps.length === 0 ? (
                      <tr><td colSpan="4" style={{color:'var(--dim)',textAlign:'center'}}>No properties yet</td></tr>
                    ) : recentProps.map(p => (
                      <tr key={p.id}>
                        <td>
                          <div style={{fontWeight:500}}>{p.title}</div>
                          <div style={{fontSize:'11px',color:'var(--dim)'}}>{p.ownerName}</div>
                        </td>
                        <td><span className="tag tag-blue">{p.type?.replace('_',' ')}</span></td>
                        <td>
                          <span className={`tag ${p.status==='AVAILABLE'?'tag-green':p.status==='OCCUPIED'?'tag-blue':'tag-gold'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td style={{fontFamily:"'Playfair Display',serif"}}>
                          ${Number(p.price).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity */}
            <div className="card">
              <div className="card-hd"><span className="card-title">System Activity</span></div>
              <div className="card-bd" style={{paddingTop:'0.5rem'}}>
                {[
                  {dot:'gold', text:'New property listed — Horizon Tower', time:'2 hours ago'},
                  {dot:'green',text:'User registered — james@email.com',    time:'4 hours ago'},
                  {dot:'blue', text:'Property updated — Meridian Plaza',     time:'Yesterday'},
                  {dot:'red',  text:'Property deleted by owner',             time:'2 days ago'},
                  {dot:'gold', text:'Role updated — owner → admin',          time:'3 days ago'},
                ].map((a,i) => (
                  <div className="activity-item" key={i}>
                    <div className={`act-dot ${a.dot}`}></div>
                    <div>
                      <div className="act-text">{a.text}</div>
                      <div className="act-time">{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
