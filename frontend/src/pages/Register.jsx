import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name:'', email:'', password:'', confirmPassword:'', role:'USER' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.password) { setError('All fields are required.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      const data = await register(form.name, form.email, form.password, form.role);
      const redirects = { ADMIN:'/admin', OWNER:'/owner', USER:'/browse' };
      navigate(redirects[data.role] || '/browse', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const css = `
  .reg-shell { display:flex; min-height:100vh; }
  .reg-left {
    width:44%; background:var(--dark2);
    border-right:1px solid var(--border);
    display:flex; flex-direction:column; justify-content:center;
    padding:4rem 3rem; position:relative; overflow:hidden;
  }
  .reg-left::before {
    content:''; position:absolute; top:-100px; right:-60px;
    width:400px; height:400px;
    background:radial-gradient(circle,rgba(201,168,76,0.07) 0%,transparent 65%);
    pointer-events:none;
  }
  .reg-brand {
    font-family:'Playfair Display',serif; font-size:20px;
    color:var(--gold); letter-spacing:0.1em; text-transform:uppercase;
    margin-bottom:3rem; z-index:1; position:relative;
  }
  .reg-brand span { color:var(--text); font-weight:400; }
  .reg-hero { z-index:1; position:relative; }
  .reg-hero h2 { font-size:34px; line-height:1.2; margin-bottom:1rem; }
  .reg-hero h2 em { font-style:italic; color:var(--gold); }
  .reg-hero p { font-size:14px; color:var(--muted); line-height:1.7; }
  .reg-roles-info { margin-top:2.5rem; display:flex; flex-direction:column; gap:14px; z-index:1; position:relative; }
  .reg-role-info { display:flex; align-items:flex-start; gap:12px; }
  .reg-role-icon {
    width:32px; height:32px; border-radius:var(--r); flex-shrink:0;
    display:flex; align-items:center; justify-content:center; font-size:14px;
  }
  .reg-role-icon.admin  { background:rgba(224,80,80,0.1); }
  .reg-role-icon.owner  { background:rgba(201,168,76,0.1); }
  .reg-role-icon.user   { background:rgba(91,155,213,0.1); }
  .reg-role-lbl { font-size:13px; font-weight:500; color:var(--text); margin-bottom:2px; }
  .reg-role-desc { font-size:12px; color:var(--muted); }

  .reg-right {
    flex:1; display:flex; align-items:center; justify-content:center;
    padding:3rem 2rem; overflow-y:auto;
  }
  .reg-form { width:100%; max-width:420px; animation:authUp .4s ease both; }
  .reg-form h3 { font-size:24px; margin-bottom:6px; }
  .reg-form > p { font-size:13px; color:var(--muted); margin-bottom:1.8rem; }

  .role-pills { display:flex; gap:8px; margin-bottom:1.6rem; flex-wrap:wrap; }
  .role-pill {
    padding:7px 16px; border-radius:20px; font-size:12px; font-weight:500;
    border:1px solid var(--border); cursor:pointer; transition:all .2s;
    display:flex; align-items:center; gap:6px; color:var(--muted);
    background:var(--dark3);
  }
  .role-pill:hover { border-color:var(--border-h); color:var(--text); }
  .role-pill.sel-admin { border-color:var(--danger); color:var(--danger); background:rgba(224,80,80,0.07); }
  .role-pill.sel-owner { border-color:var(--gold);   color:var(--gold);   background:rgba(201,168,76,0.07); }
  .role-pill.sel-user  { border-color:var(--info);   color:var(--info);   background:rgba(91,155,213,0.07); }

  .field { margin-bottom:1.1rem; }
  .field-lbl { display:block; font-size:11px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--muted); margin-bottom:7px; }
  .btn-primary {
    width:100%; background:var(--gold); border:none; border-radius:var(--r);
    color:var(--dark); font-size:14px; font-weight:500;
    padding:13px; margin-top:0.5rem; transition:all .2s;
  }
  .btn-primary:hover { background:#dbb95c; }
  .btn-primary:disabled { opacity:.6; cursor:not-allowed; }
  .alert-err {
    background:rgba(224,80,80,0.08); border:1px solid rgba(224,80,80,0.25);
    border-radius:var(--r); padding:10px 14px; font-size:13px;
    color:var(--danger); margin-bottom:1.2rem; display:none;
  }
  .alert-err.show { display:block; }
  .form-foot { text-align:center; margin-top:1.5rem; font-size:12px; color:var(--muted); }
  @media(max-width:800px){
    .reg-shell { flex-direction:column; }
    .reg-left { width:100%; padding:2rem; }
    .reg-roles-info { display:none; }
    .reg-right { padding:2rem 1.5rem 3rem; }
  }
  `;

  const roleClass = {
    ADMIN: 'sel-admin', OWNER: 'sel-owner', USER: 'sel-user'
  };

  return (
    <>
      <style>{css}</style>
      <div className="reg-shell">
        <div className="reg-left">
          <div className="reg-brand">Estate<span>s</span></div>
          <div className="reg-hero">
            <h2>Join the<br/><em>Estates</em><br/>platform.</h2>
            <p>Choose your role and get started with full-stack real estate management.</p>
          </div>
          <div className="reg-roles-info">
            <div className="reg-role-info">
              <div className="reg-role-icon admin">🛡️</div>
              <div><div className="reg-role-lbl">Admin</div><div className="reg-role-desc">Full platform control — manage users and all listings</div></div>
            </div>
            <div className="reg-role-info">
              <div className="reg-role-icon owner">🏠</div>
              <div><div className="reg-role-lbl">Owner</div><div className="reg-role-desc">Add and manage your own property listings</div></div>
            </div>
            <div className="reg-role-info">
              <div className="reg-role-icon user">👤</div>
              <div><div className="reg-role-lbl">User</div><div className="reg-role-desc">Browse and discover all available properties</div></div>
            </div>
          </div>
        </div>

        <div className="reg-right">
          <form className="reg-form" onSubmit={handleSubmit}>
            <h3>Create Account</h3>
            <p>Fill in your details to get started</p>

            {/* Role pills */}
            <div className="role-pills">
              {[['ADMIN','🛡️','Admin'],['OWNER','🏠','Owner'],['USER','👤','User']].map(([k,i,l]) => (
                <div
                  key={k}
                  className={`role-pill ${form.role === k ? roleClass[k] : ''}`}
                  onClick={() => setForm(f => ({...f, role: k}))}
                >
                  {i} {l}
                </div>
              ))}
            </div>

            <div className={`alert-err ${error ? 'show' : ''}`}>{error}</div>

            <div className="field">
              <label className="field-lbl">Full Name</label>
              <input type="text" placeholder="John Smith" value={form.name} onChange={set('name')}/>
            </div>
            <div className="field">
              <label className="field-lbl">Email Address</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={set('email')}/>
            </div>
            <div className="field">
              <label className="field-lbl">Password</label>
              <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')}/>
            </div>
            <div className="field">
              <label className="field-lbl">Confirm Password</label>
              <input type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')}/>
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>

            <div className="form-foot">
              Already have an account? <Link to="/login" style={{color:'var(--gold)'}}>Sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
