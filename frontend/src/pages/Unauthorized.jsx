import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Unauthorized() {
  const navigate = useNavigate();
  const { user }  = useAuth();

  const home = { ADMIN:'/admin', OWNER:'/owner', USER:'/browse' };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center',
      background:'var(--dark)', padding:'2rem', textAlign:'center'
    }}>
      <div style={{fontSize:'48px', marginBottom:'20px', opacity:0.3}}>🔒</div>
      <h1 style={{fontFamily:"'Playfair Display',serif", fontSize:'28px', marginBottom:'10px'}}>
        Access Denied
      </h1>
      <p style={{fontSize:'14px', color:'var(--muted)', marginBottom:'2rem', maxWidth:'380px', lineHeight:'1.7'}}>
        You don't have permission to view this page. Your role doesn't allow access to this section.
      </p>
      <button
        onClick={() => navigate(user ? (home[user.role] || '/browse') : '/login')}
        style={{
          background:'var(--gold)', border:'none', color:'var(--dark)',
          padding:'11px 28px', borderRadius:'var(--r)', fontSize:'13px',
          fontWeight:500, letterSpacing:'0.04em', cursor:'pointer'
        }}
      >
        Go to Dashboard
      </button>
    </div>
  );
}
