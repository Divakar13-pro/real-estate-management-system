import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import Navbar from '../../components/Navbar';
import { propertyService } from '../../services/propertyService';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:8080';

const css = `
.detail-shell { padding-top:var(--nav-h); min-height:100vh; }
.detail-inner { max-width:1060px; margin:0 auto; padding:2.5rem 2rem 4rem; }
.back-btn { display:inline-flex; align-items:center; gap:6px; font-size:13px; color:var(--muted); margin-bottom:1.5rem; background:none; border:none; padding:0; transition:color .2s; cursor:pointer; }
.back-btn:hover { color:var(--text); }
.detail-grid { display:grid; grid-template-columns:1fr 340px; gap:24px; }
.img-gallery { border-radius:var(--r-lg); overflow:hidden; margin-bottom:20px; }
.img-main { width:100%; height:340px; background:var(--dark4); display:flex; align-items:center; justify-content:center; overflow:hidden; }
.img-main img { width:100%; height:100%; object-fit:cover; display:block; }
.img-placeholder { display:flex; flex-direction:column; gap:10px; align-items:center; justify-content:center; width:100%; height:100%; }
.img-thumbs { display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; }
.img-thumb { width:80px; height:60px; object-fit:cover; border-radius:var(--r); cursor:pointer; border:2px solid transparent; transition:border-color .2s; background:var(--dark4); }
.img-thumb:hover { border-color:var(--border-h); }
.img-thumb.active { border-color:var(--gold); }
.detail-badges { display:flex; gap:8px; margin-bottom:14px; flex-wrap:wrap; }
.badge { font-size:10px; letter-spacing:0.08em; text-transform:uppercase; padding:4px 12px; border-radius:2px; }
.badge-type { background:rgba(201,168,76,0.1); color:var(--gold); border:1px solid var(--border-h); }
.badge-AVAILABLE   { background:rgba(76,175,128,0.12); color:var(--success); border:1px solid rgba(76,175,128,0.28); }
.badge-OCCUPIED    { background:rgba(91,155,213,0.12); color:var(--info); border:1px solid rgba(91,155,213,0.25); }
.badge-MAINTENANCE { background:rgba(201,168,76,0.1); color:var(--gold); border:1px solid var(--border-h); }
.badge-SOLD        { background:rgba(224,80,80,0.1); color:var(--danger); border:1px solid rgba(224,80,80,0.25); }
.detail-title { font-size:28px; font-weight:500; margin-bottom:8px; }
.detail-addr  { font-size:14px; color:var(--muted); margin-bottom:16px; display:flex; align-items:center; gap:6px; }
.detail-price { font-family:'Playfair Display',serif; font-size:34px; color:var(--gold); margin-bottom:20px; }
.detail-price small { font-family:'DM Sans',sans-serif; font-size:14px; color:var(--dim); }
.detail-stats { display:flex; gap:20px; flex-wrap:wrap; margin-bottom:20px; padding:16px 0; border-top:1px solid var(--border); border-bottom:1px solid var(--border); }
.stat-item { display:flex; flex-direction:column; align-items:center; gap:4px; }
.stat-val { font-family:'Playfair Display',serif; font-size:20px; }
.stat-lbl { font-size:11px; color:var(--dim); letter-spacing:0.06em; text-transform:uppercase; }
.detail-desc { font-size:14px; color:var(--muted); line-height:1.7; margin-bottom:20px; }
.owner-card { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); padding:1.2rem; display:flex; align-items:center; gap:12px; margin-bottom:12px; }
.owner-avatar { width:42px; height:42px; border-radius:50%; background:rgba(201,168,76,0.12); color:var(--gold); display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:500; flex-shrink:0; }
.owner-name { font-size:14px; font-weight:500; }
.owner-lbl  { font-size:11px; color:var(--dim); margin-top:2px; }
.action-btns { display:flex; flex-direction:column; gap:10px; margin-bottom:16px; }
.btn-chat { width:100%; background:var(--gold); border:none; color:var(--dark); padding:13px; border-radius:var(--r); font-size:14px; font-weight:500; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:background .2s; }
.btn-chat:hover { background:#dbb95c; }
.btn-buy  { width:100%; background:transparent; border:2px solid var(--success); color:var(--success); padding:12px; border-radius:var(--r); font-size:14px; font-weight:500; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:all .2s; }
.btn-buy:hover { background:rgba(76,175,128,0.1); }
.btn-buy:disabled { opacity:.4; cursor:not-allowed; border-color:var(--dim); color:var(--dim); }
.sidebar-card { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); overflow:hidden; margin-bottom:16px; }
.sidebar-card-hd { padding:1rem 1.2rem; border-bottom:1px solid var(--border); font-size:11px; font-weight:500; color:var(--muted); letter-spacing:0.08em; text-transform:uppercase; }
.sidebar-card-bd { padding:1.2rem; }
.map-frame { width:100%; height:220px; border:none; border-radius:0; filter:invert(1) hue-rotate(180deg); }
.detail-row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid rgba(201,168,76,0.06); font-size:13px; }
.detail-row:last-child { border-bottom:none; }
.detail-row-lbl { color:var(--muted); }
.detail-row-val { font-weight:500; }

/* ── CHAT OVERLAY ── */
.overlay { position:fixed; inset:0; z-index:500; background:rgba(0,0,0,0.65); display:flex; align-items:center; justify-content:center; padding:1rem; animation:bgFade .2s ease; }
@keyframes bgFade { from{opacity:0} to{opacity:1} }
.chat-box { width:100%; max-width:500px; height:580px; background:var(--dark2); border:1px solid var(--border); border-radius:var(--r-xl); display:flex; flex-direction:column; overflow:hidden; animation:boxUp .25s cubic-bezier(.22,.68,0,1.2); }
@keyframes boxUp { from{transform:translateY(28px);opacity:0} to{transform:translateY(0);opacity:1} }
.chat-hd { padding:1rem 1.2rem; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; background:var(--dark3); flex-shrink:0; }
.chat-hd-left { display:flex; align-items:center; gap:10px; }
.chat-av { width:36px; height:36px; border-radius:50%; background:rgba(201,168,76,0.15); color:var(--gold); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:500; }
.chat-hd-name { font-size:14px; font-weight:500; color:var(--text); }
.chat-hd-sub { font-size:11px; color:var(--success); margin-top:1px; display:flex; align-items:center; gap:5px; }
.ws-dot { width:6px; height:6px; border-radius:50%; background:var(--success); display:inline-block; }
.ws-dot.off { background:var(--danger); }
.chat-close { background:none; border:none; color:var(--muted); font-size:22px; cursor:pointer; line-height:1; padding:2px 6px; transition:color .2s; }
.chat-close:hover { color:var(--text); }
.chat-msgs { flex:1; overflow-y:auto; padding:1.2rem; display:flex; flex-direction:column; gap:12px; }
.chat-msgs::-webkit-scrollbar { width:4px; }
.chat-msgs::-webkit-scrollbar-thumb { background:var(--dark5); border-radius:2px; }
.msg-row { display:flex; gap:8px; align-items:flex-end; }
.msg-row.me { flex-direction:row-reverse; }
.msg-av { width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:500; flex-shrink:0; }
.msg-av.owner { background:rgba(201,168,76,0.15); color:var(--gold); }
.msg-av.me { background:rgba(91,155,213,0.15); color:var(--info); }
.msg-content { display:flex; flex-direction:column; max-width:76%; }
.msg-row.me .msg-content { align-items:flex-end; }
.bubble { padding:10px 14px; border-radius:14px; font-size:13px; line-height:1.55; word-break:break-word; }
.bubble.owner { background:var(--dark4); color:var(--text); border-bottom-left-radius:3px; }
.bubble.me    { background:var(--gold); color:var(--dark); border-bottom-right-radius:3px; }
.msg-time { font-size:10px; color:var(--dim); margin-top:3px; }
.typing-row { display:flex; gap:8px; align-items:flex-end; }
.typing-bub { background:var(--dark4); border-radius:14px; border-bottom-left-radius:3px; padding:12px 16px; display:flex; gap:4px; align-items:center; }
.dot { width:7px; height:7px; border-radius:50%; background:var(--muted); animation:dotBounce 1.2s infinite; }
.dot:nth-child(2){animation-delay:.18s}
.dot:nth-child(3){animation-delay:.36s}
@keyframes dotBounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}
.quick-btns { display:flex; gap:8px; flex-wrap:wrap; padding:0.5rem 1.2rem 0.8rem; flex-shrink:0; border-top:1px solid var(--border); }
.qbtn { background:var(--dark4); border:1px solid var(--border); color:var(--muted); font-size:12px; padding:6px 13px; border-radius:12px; cursor:pointer; transition:all .2s; white-space:nowrap; }
.qbtn:hover { border-color:var(--gold); color:var(--gold); }
.chat-footer { display:flex; gap:8px; padding:1rem 1.2rem; border-top:1px solid var(--border); background:var(--dark3); flex-shrink:0; }
.chat-input-f { flex:1; background:var(--dark4); border:1px solid var(--border); border-radius:20px; padding:9px 16px; color:var(--text); font-size:13px; font-family:'DM Sans',sans-serif; outline:none; transition:border-color .2s; }
.chat-input-f:focus { border-color:var(--border-h); }
.chat-send { width:38px; height:38px; border-radius:50%; background:var(--gold); border:none; color:var(--dark); font-size:16px; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:background .2s; }
.chat-send:hover { background:#dbb95c; }
.no-ws { font-size:12px; color:var(--danger); padding:8px 1.2rem; background:rgba(224,80,80,0.07); border-top:1px solid rgba(224,80,80,0.15); text-align:center; flex-shrink:0; }

/* ── PURCHASE MODAL ── */
.modal-box { width:100%; max-width:460px; background:var(--dark2); border:1px solid var(--border); border-radius:var(--r-xl); overflow:hidden; animation:boxUp .25s cubic-bezier(.22,.68,0,1.2); }
.modal-hd { padding:1.3rem 1.5rem; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; }
.modal-hd h3 { font-family:'Playfair Display',serif; font-size:18px; font-weight:500; }
.modal-bd { padding:1.5rem; }
.modal-ft { padding:1rem 1.5rem; border-top:1px solid var(--border); display:flex; gap:10px; }
.buy-summary { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); padding:1.1rem; margin-bottom:1.3rem; }
.bs-row { display:flex; justify-content:space-between; font-size:13px; padding:5px 0; border-bottom:1px solid rgba(201,168,76,0.06); }
.bs-row:last-child { border-bottom:none; padding-top:10px; font-size:15px; }
.bs-lbl { color:var(--muted); }
.bs-price { color:var(--gold); font-family:'Playfair Display',serif; font-weight:500; }
.f-lbl { display:block; font-size:11px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--muted); margin-bottom:6px; margin-top:12px; }
.btn-confirm { flex:1; background:var(--success); border:none; color:#fff; padding:12px; border-radius:var(--r); font-size:13px; font-weight:500; cursor:pointer; transition:background .2s; }
.btn-confirm:hover { background:#3d9e6a; }
.btn-confirm:disabled { opacity:.5; cursor:not-allowed; }
.btn-cancel2 { flex:1; background:var(--dark4); border:1px solid var(--border); color:var(--muted); padding:12px; border-radius:var(--r); font-size:13px; cursor:pointer; transition:all .2s; }
.btn-cancel2:hover { border-color:var(--border-h); color:var(--text); }
.success-wrap { text-align:center; padding:2.5rem 1.5rem; }
.success-icon { font-size:52px; margin-bottom:1rem; }
.success-title { font-family:'Playfair Display',serif; font-size:22px; margin-bottom:10px; }
.success-sub { font-size:13px; color:var(--muted); line-height:1.7; max-width:320px; margin:0 auto 1.2rem; }
.ref-code { font-family:'JetBrains Mono',monospace; font-size:14px; color:var(--gold); background:rgba(201,168,76,0.08); border:1px solid var(--border-h); padding:10px 24px; border-radius:var(--r); display:inline-block; margin-bottom:1.5rem; letter-spacing:0.1em; }
.btn-done { background:var(--gold); border:none; color:var(--dark); padding:11px 36px; border-radius:var(--r); font-size:14px; font-weight:500; cursor:pointer; }

@media(max-width:780px){
  .detail-grid { grid-template-columns:1fr; }
  .chat-box { height:75vh; max-width:100%; }
}
`;

const QUICK = ['Is this still available?','Can I schedule a visit?','Is the price negotiable?','Are pets allowed?','What utilities are included?'];

function nowTime() {
  return new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
}

export default function PropertyDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [imgErrors, setImgErrors] = useState({});

  // ── Chat state ──────────────────────────────────
  const [chatOpen, setChatOpen]   = useState(false);
  const [messages, setMessages]   = useState([]);
  const [inputMsg, setInputMsg]   = useState('');
  const [wsReady, setWsReady]     = useState(false);
  const [chatInit, setChatInit]   = useState(false);
  const stompRef = useRef(null);
  const msgsEnd  = useRef(null);

  // ── Purchase state ──────────────────────────────
  const [buyOpen, setBuyOpen]   = useState(false);
  const [buyStep, setBuyStep]   = useState('form');
  const [buyRef,  setBuyRef]    = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [buyForm, setBuyForm]   = useState({
    fullName: user?.name  || '',
    email:    user?.email || '',
    phone:    '',
    moveIn:   '',
  });

  // Load property
  useEffect(() => {
    propertyService.getById(id)
      .then(setProperty).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  // Auto-scroll chat
  useEffect(() => {
    msgsEnd.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages]);

  // ── Connect WebSocket when chat opens ───────────
  const openChat = async (prop) => {
    if (!chatInit) {
      // Load history first
      const roomId = `property_${prop.id}`;
      try {
        const history = await propertyService.getChatHistory(roomId);
        setMessages(history.map(m => ({
          id:         m.id,
          from:       m.senderEmail === user?.email ? 'me' : 'owner',
          senderName: m.senderName,
          text:       m.content,
          time:       new Date(m.sentAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
        })));
      } catch (_) {}
      setChatInit(true);
    }

    // Connect STOMP over SockJS
    if (!stompRef.current) {
      const roomId = `property_${prop.id}`;
      const client = new Client({
        webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),
        reconnectDelay: 3000,
        onConnect: () => {
          setWsReady(true);
          // Subscribe to this property's chat room
          client.subscribe(`/topic/chat/${roomId}`, (frame) => {
            const msg = JSON.parse(frame.body);
            setMessages(prev => {
              // avoid duplicates
              if (prev.find(m => m.id === msg.id)) return prev;
              return [...prev, {
                id:         msg.id,
                from:       msg.senderEmail === user?.email ? 'me' : 'owner',
                senderName: msg.senderName,
                text:       msg.content,
                time:       new Date(msg.sentAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
              }];
            });
          });
        },
        onDisconnect: () => setWsReady(false),
        onStompError: () => setWsReady(false),
      });
      client.activate();
      stompRef.current = client;
    }

    setChatOpen(true);
  };

  // Disconnect on unmount
  useEffect(() => {
    return () => {
      stompRef.current?.deactivate();
    };
  }, []);

  const sendMsg = (text) => {
    const content = text || inputMsg.trim();
    if (!content || !wsReady || !stompRef.current) return;
    setInputMsg('');

    stompRef.current.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({
        roomId:      `property_${property.id}`,
        senderEmail: user?.email || 'anonymous',
        senderName:  user?.name  || 'User',
        senderRole:  user?.role  || 'USER',
        content,
      }),
    });
  };

  // ── Purchase submit ─────────────────────────────
  const confirmPurchase = async () => {
    if (!buyForm.fullName || !buyForm.email || !buyForm.phone) return;
    setSubmitting(true);
    try {
      const res = await propertyService.submitPurchase({
        propertyId: property.id,
        buyerName:  buyForm.fullName,
        buyerEmail: buyForm.email,
        buyerPhone: buyForm.phone,
        moveInDate: buyForm.moveIn,
      });
      setBuyRef(res.referenceCode);
      setBuyStep('success');
    } catch (err) {
      alert('Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const imgUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  const ownerInit = property?.ownerName?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'O';
  const userInit  = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';
  const isSold    = property?.status === 'SOLD';
  const mapQuery  = encodeURIComponent(property?.address || '');

  if (loading) return (<><Navbar /><div style={{paddingTop:'var(--nav-h)',display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh',color:'var(--muted)'}}>Loading…</div></>);
  if (!property) return (<><Navbar /><div style={{paddingTop:'var(--nav-h)',textAlign:'center',padding:'4rem',color:'var(--dim)'}}>Property not found.</div></>);

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="detail-shell">
        <div className="detail-inner">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back to listings</button>

          <div className="detail-grid">
            {/* LEFT */}
            <div>
              <div className="img-gallery">
                <div className="img-main">
                  {property.imageUrls?.length > 0 && !imgErrors[activeImg] ? (
                    <img src={imgUrl(property.imageUrls[activeImg])} alt={property.title}
                      onError={() => setImgErrors(e => ({...e,[activeImg]:true}))}/>
                  ) : (
                    <div className="img-placeholder">
                      <span style={{fontSize:'52px',opacity:0.2}}>
                        {property.type==='RESIDENTIAL'?'🏠':property.type==='COMMERCIAL'?'🏢':'🏬'}
                      </span>
                      <span style={{fontSize:'11px',color:'var(--dim)',letterSpacing:'0.1em',textTransform:'uppercase'}}>No Image</span>
                    </div>
                  )}
                </div>
                {property.imageUrls?.length > 1 && (
                  <div className="img-thumbs">
                    {property.imageUrls.map((url,i) => (
                      <img key={i} className={`img-thumb ${activeImg===i?'active':''}`}
                        src={imgUrl(url)} alt=""
                        onClick={() => setActiveImg(i)}
                        onError={() => setImgErrors(e => ({...e,[i]:true}))}/>
                    ))}
                  </div>
                )}
              </div>

              <div className="detail-badges">
                <span className="badge badge-type">{property.type?.replace('_',' ')}</span>
                <span className={`badge badge-${property.status}`}>{property.status}</span>
              </div>
              <h1 className="detail-title">{property.title}</h1>
              <div className="detail-addr">📍 {property.address}</div>
              <div className="detail-price">${Number(property.price).toLocaleString()}<small> / month</small></div>

              {(property.areaSqft || property.bedrooms || property.bathrooms) && (
                <div className="detail-stats">
                  {property.areaSqft  && <div className="stat-item"><span className="stat-val">{property.areaSqft.toLocaleString()}</span><span className="stat-lbl">sqft</span></div>}
                  {property.bedrooms  && <div className="stat-item"><span className="stat-val">{property.bedrooms}</span><span className="stat-lbl">bedrooms</span></div>}
                  {property.bathrooms && <div className="stat-item"><span className="stat-val">{property.bathrooms}</span><span className="stat-lbl">bathrooms</span></div>}
                </div>
              )}
              {property.description && <p className="detail-desc">{property.description}</p>}

              <div className="owner-card">
                <div className="owner-avatar">{ownerInit}</div>
                <div>
                  <div className="owner-name">{property.ownerName}</div>
                  <div className="owner-lbl">Property Owner</div>
                </div>
              </div>

              <div className="action-btns">
                <button className="btn-chat" onClick={() => openChat(property)}>
                  💬 Chat with Owner (Live)
                </button>
                <button className="btn-buy"
                  onClick={() => { setBuyStep('form'); setBuyOpen(true); }}
                  disabled={isSold}>
                  {isSold ? '✗ Already Sold' : '🏠 Purchase Property'}
                </button>
              </div>
            </div>

            {/* SIDEBAR */}
            <div>
              <div className="sidebar-card">
                <div className="sidebar-card-hd">Location</div>
                <iframe className="map-frame" title="map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent((property.longitude||77.5946)-0.01 + ',' + ((property.latitude||12.9716)-0.01) + ',' + ((property.longitude||77.5946)+0.01) + ',' + ((property.latitude||12.9716)+0.01))}&layer=mapnik&marker=${property.latitude||12.9716},${property.longitude||77.5946}`}
                />
                <div style={{padding:'8px 12px',borderTop:'1px solid var(--border)'}}>
                  <a href={`https://www.openstreetmap.org/?mlat=${property.latitude||12.9716}&mlon=${property.longitude||77.5946}`}
                     target="_blank" rel="noreferrer"
                     style={{fontSize:'12px',color:'var(--gold)'}}>
                    View on OpenStreetMap →
                  </a>
                </div>
              </div>

              <div className="sidebar-card">
                <div className="sidebar-card-hd">Details</div>
                <div className="sidebar-card-bd">
                  {[
                    ['Type',      property.type?.replace('_',' ')],
                    ['Status',    property.status],
                    ['Price',     `$${Number(property.price).toLocaleString()}/mo`],
                    ['Area',      property.areaSqft ? `${property.areaSqft.toLocaleString()} sqft` : '—'],
                    ['Bedrooms',  property.bedrooms  || '—'],
                    ['Bathrooms', property.bathrooms || '—'],
                    ['Listed',    property.createdAt ? new Date(property.createdAt).toLocaleDateString() : '—'],
                  ].map(([l,v]) => (
                    <div className="detail-row" key={l}>
                      <span className="detail-row-lbl">{l}</span>
                      <span className="detail-row-val">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── REAL-TIME CHAT OVERLAY ── */}
      {chatOpen && (
        <div className="overlay" onClick={e => e.target===e.currentTarget && setChatOpen(false)}>
          <div className="chat-box">
            <div className="chat-hd">
              <div className="chat-hd-left">
                <div className="chat-av">{ownerInit}</div>
                <div>
                  <div className="chat-hd-name">{property.ownerName}</div>
                  <div className="chat-hd-sub">
                    <span className={`ws-dot ${wsReady?'':'off'}`}/>
                    {wsReady ? 'Live · Connected' : 'Connecting…'}
                  </div>
                </div>
              </div>
              <button className="chat-close" onClick={() => setChatOpen(false)}>×</button>
            </div>

            <div className="chat-msgs">
              {messages.length === 0 && (
                <div style={{textAlign:'center',color:'var(--dim)',fontSize:'13px',marginTop:'2rem'}}>
                  <div style={{fontSize:'28px',marginBottom:'8px',opacity:0.3}}>💬</div>
                  Start the conversation with the owner
                </div>
              )}
              {messages.map((m, i) => (
                <div key={m.id || i} className={`msg-row ${m.from==='me'?'me':''}`}>
                  <div className={`msg-av ${m.from==='me'?'me':'owner'}`}>
                    {m.from==='me' ? userInit : ownerInit}
                  </div>
                  <div className="msg-content">
                    <div className={`bubble ${m.from==='me'?'me':'owner'}`}>{m.text}</div>
                    <div className="msg-time">{m.time}</div>
                  </div>
                </div>
              ))}
              <div ref={msgsEnd}/>
            </div>

            {messages.length === 0 && (
              <div className="quick-btns">
                {QUICK.map(q => (
                  <button key={q} className="qbtn" onClick={() => sendMsg(q)}>{q}</button>
                ))}
              </div>
            )}

            {!wsReady && (
              <div className="no-ws">⚠ Not connected — make sure the backend is running</div>
            )}

            <div className="chat-footer">
              <input className="chat-input-f" placeholder="Type a message…"
                value={inputMsg}
                onChange={e => setInputMsg(e.target.value)}
                onKeyDown={e => e.key==='Enter' && sendMsg()}
                disabled={!wsReady}
              />
              <button className="chat-send" onClick={() => sendMsg()} disabled={!wsReady}>➤</button>
            </div>
          </div>
        </div>
      )}

      {/* ── PURCHASE MODAL ── */}
      {buyOpen && (
        <div className="overlay" onClick={e => { if(e.target===e.currentTarget && buyStep!=='success') setBuyOpen(false); }}>
          <div className="modal-box">
            {buyStep === 'form' ? (
              <>
                <div className="modal-hd">
                  <h3>Purchase Property</h3>
                  <button className="chat-close" onClick={() => setBuyOpen(false)}>×</button>
                </div>
                <div className="modal-bd">
                  <div className="buy-summary">
                    <div className="bs-row"><span className="bs-lbl">Property</span><span style={{fontWeight:500,fontSize:'12px',maxWidth:'200px',textAlign:'right'}}>{property.title}</span></div>
                    <div className="bs-row"><span className="bs-lbl">Type</span><span>{property.type?.replace('_',' ')}</span></div>
                    <div className="bs-row"><span className="bs-lbl">Location</span><span style={{fontSize:'11px',maxWidth:'190px',textAlign:'right'}}>{property.address}</span></div>
                    <div className="bs-row"><span className="bs-lbl">Monthly Rent</span><span className="bs-price">${Number(property.price).toLocaleString()}</span></div>
                  </div>
                  <label className="f-lbl">Full Name</label>
                  <input value={buyForm.fullName} onChange={e => setBuyForm(f=>({...f,fullName:e.target.value}))} placeholder="Your full name"/>
                  <label className="f-lbl">Email Address</label>
                  <input type="email" value={buyForm.email} onChange={e => setBuyForm(f=>({...f,email:e.target.value}))} placeholder="you@email.com"/>
                  <label className="f-lbl">Phone Number</label>
                  <input value={buyForm.phone} onChange={e => setBuyForm(f=>({...f,phone:e.target.value}))} placeholder="+91 98765 43210"/>
                  <label className="f-lbl">Preferred Move-in Date</label>
                  <input type="date" value={buyForm.moveIn} onChange={e => setBuyForm(f=>({...f,moveIn:e.target.value}))}/>
                </div>
                <div className="modal-ft">
                  <button className="btn-cancel2" onClick={() => setBuyOpen(false)}>Cancel</button>
                  <button className="btn-confirm"
                    onClick={confirmPurchase}
                    disabled={!buyForm.fullName || !buyForm.email || !buyForm.phone || submitting}>
                    {submitting ? 'Submitting…' : '✓ Confirm Booking'}
                  </button>
                </div>
              </>
            ) : (
              <div className="success-wrap">
                <div className="success-icon">🎉</div>
                <div className="success-title">Booking Confirmed!</div>
                <p className="success-sub">
                  Your request for <strong>{property.title}</strong> has been saved.
                  The owner will be notified instantly and will contact you within 24 hours.
                </p>
                <div className="ref-code">{buyRef}</div>
                <div style={{fontSize:'12px',color:'var(--dim)',marginBottom:'1.5rem'}}>Save this reference number</div>
                <button className="btn-done" onClick={() => { setBuyOpen(false); setBuyStep('form'); }}>Done</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
