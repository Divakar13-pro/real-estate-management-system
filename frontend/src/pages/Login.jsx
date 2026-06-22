import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const css = `
.auth-shell { display:flex; min-height:100vh; overflow:hidden; }

/* Left panel */
.auth-left {
  width:52%; background:var(--dark2);
  border-right:1px solid var(--border);
  display:flex; flex-direction:column; justify-content:space-between;
  padding:3rem; position:relative; overflow:hidden;
}
.auth-left::before {
  content:''; position:absolute; top:-120px; left:-80px;
  width:500px; height:500px;
  background:radial-gradient(circle,rgba(201,168,76,0.07) 0%,transparent 65%);
  pointer-events:none;
}
.auth-left::after {
  content:''; position:absolute; bottom:-80px; right:-60px;
  width:380px; height:380px;
  background:radial-gradient(circle,rgba(91,155,213,0.05) 0%,transparent 65%);
  pointer-events:none;
}
.auth-brand { display:flex; align-items:center; gap:12px; z-index:1; }
.auth-brand-icon {
  width:38px; height:38px; border:1px solid var(--border-h);
  border-radius:var(--r);
  display:flex; align-items:center; justify-content:center;
}
.auth-brand-name {
  font-family:'Playfair Display',serif; font-size:20px;
  color:var(--gold); letter-spacing:0.1em; text-transform:uppercase;
}
.auth-brand-name span { color:var(--text); font-weight:400; }
.auth-hero { flex:1; display:flex; flex-direction:column; justify-content:center; z-index:1; padding:2rem 0; }
.auth-hero h1 {
  font-family:'Playfair Display',serif; font-size:40px;
  font-weight:500; line-height:1.15; margin-bottom:1rem;
}
.auth-hero h1 em { font-style:italic; color:var(--gold); }
.auth-hero p { font-size:14px; color:var(--muted); line-height:1.7; max-width:360px; }
.auth-features { display:flex; flex-direction:column; gap:12px; margin-top:2rem; z-index:1; }
.auth-feat { display:flex; align-items:center; gap:12px; font-size:13px; color:var(--muted); }
.auth-feat-dot {
  width:24px; height:24px; border-radius:50%;
  background:rgba(201,168,76,0.08); border:1px solid var(--border);
  display:flex; align-items:center; justify-content:center;
  font-size:11px; color:var(--gold); flex-shrink:0;
}
.auth-footer { font-size:11px; color:var(--dim); letter-spacing:0.07em; z-index:1; }

/* Right panel */
.auth-right {
  flex:1; display:flex; align-items:center; justify-content:center;
  padding:3rem 2rem; overflow-y:auto;
}
.auth-form {
  width:100%; max-width:420px;
  animation:authUp .45s cubic-bezier(.22,.68,0,1.2) both;
}
@keyframes authUp {
  from { opacity:0; transform:translateY(20px); }
  to   { opacity:1; transform:translateY(0); }
}
.auth-form-hd { margin-bottom:2rem; }
.auth-form-hd h2 { font-size:28px; margin-bottom:6px; }
.auth-form-hd p  { font-size:13px; color:var(--muted); }

/* Role cards */
.role-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-bottom:1.8rem; }
.role-opt {
  background:var(--dark3); border:1px solid var(--border);
  border-radius:var(--r); padding:14px 10px; text-align:center;
  cursor:pointer; transition:all .2s; position:relative;
}
.role-opt:hover { border-color:var(--border-h); background:var(--dark4); }
.role-opt.sel { border-color:var(--gold); background:rgba(201,168,76,0.06); }
.role-opt.sel::after {
  content:'✓'; position:absolute; top:6px; right:8px;
  font-size:10px; color:var(--gold);
}
.role-opt-icon { font-size:22px; display:block; margin-bottom:6px; }
.role-opt-name { font-size:12px; font-weight:500; color:var(--text); letter-spacing:0.04em; }
.role-opt-desc { font-size:10px; color:var(--dim); margin-top:2px; }

/* Form fields */
.field { margin-bottom:1.2rem; }
.field-lbl {
  display:block; font-size:11px; font-weight:500;
  letter-spacing:0.1em; text-transform:uppercase;
  color:var(--muted); margin-bottom:7px;
}
.input-wrap { position:relative; }
.input-wrap input { padding-right:40px; }
.eye-btn {
  position:absolute; right:12px; top:50%; transform:translateY(-50%);
  background:none; border:none; color:var(--muted); font-size:14px; padding:4px;
}
.eye-btn:hover { color:var(--text); }
.field-err { font-size:11px; color:var(--danger); margin-top:5px; display:none; }
.field-err.show { display:block; }
input.err { border-color:var(--danger) !important; }

/* Options */
.opts-row { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.8rem; font-size:12px; }
.chk-wrap { display:flex; align-items:center; gap:8px; cursor:pointer; color:var(--muted); }
.chk-wrap input { width:auto; }
.forgot { color:var(--gold); font-size:12px; }

/* Buttons */
.btn-primary {
  width:100%; background:var(--gold); border:none; border-radius:var(--r);
  color:var(--dark); font-size:14px; font-weight:500;
  letter-spacing:0.05em; padding:13px; transition:all .2s;
}
.btn-primary:hover { background:#dbb95c; }
.btn-primary:active { transform:scale(0.99); }
.btn-primary:disabled { opacity:0.6; cursor:not-allowed; }

.divider-or { display:flex; align-items:center; gap:12px; margin:1.4rem 0; }
.divider-or::before,.divider-or::after { content:''; flex:1; height:1px; background:var(--border); }
.divider-or span { font-size:11px; color:var(--dim); letter-spacing:0.08em; }

.alt-btns { display:flex; gap:10px; }
.btn-alt {
  flex:1; background:var(--dark3); border:1px solid var(--border);
  border-radius:var(--r); color:var(--muted); font-size:12px;
  padding:10px; transition:all .2s;
  display:flex; align-items:center; justify-content:center; gap:8px;
}
.btn-alt:hover { border-color:var(--border-h); color:var(--text); }

.form-foot { text-align:center; margin-top:1.8rem; font-size:12px; color:var(--muted); }

/* Error alert */
.alert-err {
  background:rgba(224,80,80,0.08); border:1px solid rgba(224,80,80,0.25);
  border-radius:var(--r); padding:10px 14px; font-size:13px;
  color:var(--danger); margin-bottom:1.2rem; display:none;
}
.alert-err.show { display:block; }

@media(max-width:800px){
  .auth-shell { flex-direction:column; }
  .auth-left { width:100%; padding:2rem; }
  .auth-hero { padding:1rem 0; }
  .auth-hero h1 { font-size:26px; }
  .auth-features { display:none; }
  .auth-right { padding:2rem 1.5rem 3rem; }
}
`;

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [role, setRole]     = useState('OWNER');
  const [email, setEmail]   = useState('');
  const [pass, setPass]     = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const roles = [
    { key:'ADMIN', icon:'🛡️', label:'Admin',  desc:'Full control' },
    { key:'OWNER', icon:'🏠', label:'Owner',  desc:'My properties' },
    { key:'USER',  icon:'👤', label:'User',   desc:'Browse listings' },
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    if (!email || !pass) { setError('Please enter email and password.'); return; }
    setLoading(true);
    try {
      const data = await login(email, pass);
      const redirects = { ADMIN:'/admin', OWNER:'/owner', USER:'/browse' };
      navigate(redirects[data.role] || '/browse', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="auth-shell">

        {/* Left */}
        <div className="auth-left">
          <div className="auth-brand">
            <div className="auth-brand-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" strokeWidth="1.5">
                <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
                <path d="M9 21V12h6v9"/>
              </svg>
            </div>
            <div className="auth-brand-name">Real Estate<span>s</span></div>
          </div>

          <div className="auth-hero">
            <h1>Manage your<br/>portfolio <em>with</em><br/>confidence.</h1>
            <p>A complete real estate management platform — built with Spring Boot, React, and secured by JWT.</p>
            <div className="auth-features">
              {['Real-time listing updates']
                .map((f,i) => (
                <div className="auth-feat" key={i}>
                  <div className="auth-feat-dot">✦</div>
                  {f}
                </div>
              ))}
            </div>
          </div>
          <div className="auth-footer">© 2025 ESTATES · REAL ESTATE MANAGEMENT SYSTEM</div>
        </div>

        {/* Right */}
        <div className="auth-right">
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form-hd">
              <h2>Welcome back</h2>
              <p>Sign in to continue to your dashboard</p>
            </div>

            {/* Role */}
            <div className="role-grid">
              {roles.map(r => (
                <div
                  key={r.key}
                  className={`role-opt ${role === r.key ? 'sel' : ''}`}
                  onClick={() => setRole(r.key)}
                >
                  <span className="role-opt-icon">{r.icon}</span>
                  <div className="role-opt-name">{r.label}</div>
                  <div className="role-opt-desc">{r.desc}</div>
                </div>
                
              ))}
            </div>

            {/* Error */}
            <div className={`alert-err ${error ? 'show' : ''}`}>{error}</div>

            {/* Email */}
            <div className="field">
              <label className="field-lbl">Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="field">
              <label className="field-lbl">Password</label>
              <div className="input-wrap">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={pass}
                  onChange={e => setPass(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}>
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="opts-row">
              <label className="chk-wrap">
                <input type="checkbox"/> Remember me
              </label>
              <a href="#" className="forgot">Forgot password?</a>
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>

            <div className="divider-or"><span>or</span></div>

            <div className="alt-btns">
              <button type="button" className="btn-alt">Google</button>
              <button type="button" className="btn-alt">SSO</button>
            </div>

            <div className="form-foot">
              Don't have an account? <Link to="/register" className="forgot">Create one</Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
