import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import Navbar from '../../components/Navbar';
import { propertyService } from '../../services/propertyService';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:8080';

const css = `
.dash-shell { padding-top:var(--nav-h); min-height:100vh; }
.dash-inner { max-width:1200px; margin:0 auto; padding:2rem 2rem 4rem; }
.dash-hd { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:1.8rem; }
.dash-hd h1 { font-size:26px; }
.dash-hd p  { font-size:13px; color:var(--muted); margin-top:4px; }
.btn-add { background:var(--gold); color:var(--dark); border:none; padding:9px 20px; border-radius:var(--r); font-size:13px; font-weight:500; text-decoration:none; letter-spacing:0.04em; }

/* Tabs */
.dash-tabs { display:flex; gap:0; border-bottom:1px solid var(--border); margin-bottom:2rem; }
.dash-tab { background:none; border:none; border-bottom:2px solid transparent; color:var(--muted); font-family:'DM Sans',sans-serif; font-size:13px; letter-spacing:0.04em; padding:10px 20px; cursor:pointer; transition:all .2s; display:flex; align-items:center; gap:8px; margin-bottom:-1px; }
.dash-tab:hover { color:var(--text); }
.dash-tab.active { color:var(--gold); border-bottom-color:var(--gold); }
.notif-count { background:var(--gold); color:var(--dark); font-size:10px; font-weight:700; width:18px; height:18px; border-radius:50%; display:flex; align-items:center; justify-content:center; }

/* Metrics */
.metrics { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:2rem; }
.metric { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); padding:1.2rem 1.3rem; position:relative; overflow:hidden; }
.metric::before { content:''; position:absolute; top:0; left:0; right:0; height:2px; background:var(--gold); opacity:0.35; }
.metric.accent::before { opacity:1; }
.metric-lbl { font-size:11px; color:var(--muted); letter-spacing:0.1em; text-transform:uppercase; margin-bottom:8px; }
.metric-val { font-family:'Playfair Display',serif; font-size:28px; }
.metric-sub { font-size:11px; color:var(--dim); margin-top:5px; }

/* Two col layout */
.two-col { display:grid; grid-template-columns:1fr 400px; gap:18px; }
.card { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); overflow:hidden; }
.card-hd { padding:0.9rem 1.2rem; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; flex-shrink:0; }
.card-title { font-family:'Playfair Display',serif; font-size:15px; font-weight:500; }

/* Table */
table { width:100%; border-collapse:collapse; }
th { text-align:left; font-size:11px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--dim); padding:10px 14px; border-bottom:1px solid var(--border); }
tbody tr { border-bottom:1px solid rgba(201,168,76,0.06); transition:background .15s; }
tbody tr:hover { background:rgba(201,168,76,0.03); }
td { padding:11px 14px; font-size:13px; vertical-align:middle; }
.tag { display:inline-block; font-size:10px; letter-spacing:0.06em; text-transform:uppercase; padding:3px 9px; border-radius:2px; }
.tag-green { background:rgba(76,175,128,0.12); color:var(--success); }
.tag-blue  { background:rgba(91,155,213,0.12); color:var(--info); }
.tag-gold  { background:rgba(201,168,76,0.12); color:var(--gold); }
.tag-red   { background:rgba(224,80,80,0.1);   color:var(--danger); }

/* ── CHAT INBOX ── */
.chat-inbox { display:flex; height:520px; }
.chat-sidebar { width:180px; border-right:1px solid var(--border); display:flex; flex-direction:column; flex-shrink:0; overflow-y:auto; }
.chat-sidebar-hd { padding:10px 12px; font-size:11px; font-weight:500; letter-spacing:0.08em; text-transform:uppercase; color:var(--dim); border-bottom:1px solid var(--border); flex-shrink:0; }
.conv-item { padding:10px 12px; cursor:pointer; border-bottom:1px solid rgba(201,168,76,0.06); transition:background .15s; }
.conv-item:hover { background:rgba(201,168,76,0.05); }
.conv-item.active { background:rgba(201,168,76,0.08); border-left:2px solid var(--gold); }
.conv-item.unread .conv-name { color:var(--gold); }
.conv-name { font-size:12px; font-weight:500; color:var(--text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.conv-prop { font-size:10px; color:var(--dim); margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.conv-preview { font-size:10px; color:var(--dim); margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.unread-dot { width:6px; height:6px; border-radius:50%; background:var(--gold); display:inline-block; margin-left:4px; vertical-align:middle; }
.chat-empty-sidebar { padding:1.5rem 12px; font-size:12px; color:var(--dim); text-align:center; line-height:1.6; }

/* Chat window */
.chat-window { flex:1; display:flex; flex-direction:column; min-width:0; }
.chat-win-hd { padding:10px 14px; border-bottom:1px solid var(--border); display:flex; align-items:center; gap:10px; background:var(--dark4); flex-shrink:0; }
.chat-win-av { width:30px; height:30px; border-radius:50%; background:rgba(91,155,213,0.15); color:var(--info); display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:500; flex-shrink:0; }
.chat-win-name { font-size:13px; font-weight:500; }
.chat-win-sub  { font-size:11px; color:var(--muted); }
.ws-pill { display:flex; align-items:center; gap:4px; font-size:10px; margin-left:auto; }
.ws-dot { width:6px; height:6px; border-radius:50%; background:var(--success); }
.ws-dot.off { background:var(--danger); }

.chat-msgs { flex:1; overflow-y:auto; padding:1rem; display:flex; flex-direction:column; gap:10px; }
.chat-msgs::-webkit-scrollbar { width:3px; }
.chat-msgs::-webkit-scrollbar-thumb { background:var(--dark5); border-radius:2px; }
.msg-row { display:flex; gap:7px; align-items:flex-end; }
.msg-row.me { flex-direction:row-reverse; }
.msg-av { width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:9px; font-weight:500; flex-shrink:0; }
.msg-av.user  { background:rgba(91,155,213,0.15); color:var(--info); }
.msg-av.me    { background:rgba(201,168,76,0.15);  color:var(--gold); }
.msg-content  { display:flex; flex-direction:column; max-width:72%; }
.msg-row.me .msg-content { align-items:flex-end; }
.bubble { padding:8px 12px; border-radius:12px; font-size:12px; line-height:1.5; word-break:break-word; }
.bubble.user  { background:var(--dark5); color:var(--text); border-bottom-left-radius:3px; }
.bubble.me    { background:var(--gold);  color:var(--dark); border-bottom-right-radius:3px; }
.msg-time { font-size:9px; color:var(--dim); margin-top:2px; }

.chat-no-conv { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; color:var(--dim); gap:10px; }
.chat-no-conv-icon { font-size:36px; opacity:0.2; }

.chat-footer { display:flex; gap:8px; padding:10px 12px; border-top:1px solid var(--border); background:var(--dark4); flex-shrink:0; }
.chat-input-f { flex:1; background:var(--dark3); border:1px solid var(--border); border-radius:16px; padding:8px 14px; color:var(--text); font-size:12px; font-family:'DM Sans',sans-serif; outline:none; transition:border-color .2s; }
.chat-input-f:focus { border-color:var(--border-h); }
.chat-input-f:disabled { opacity:0.4; }
.chat-send { width:34px; height:34px; border-radius:50%; background:var(--gold); border:none; color:var(--dark); font-size:14px; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:background .2s; }
.chat-send:hover { background:#dbb95c; }
.chat-send:disabled { opacity:0.4; cursor:not-allowed; }

/* Purchase requests */
.req-list { overflow-y:auto; max-height:520px; }
.req-item { padding:1rem 1.2rem; border-bottom:1px solid rgba(201,168,76,0.07); }
.req-item.new { border-left:3px solid var(--gold); }
.req-top { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px; }
.req-name { font-size:13px; font-weight:500; }
.req-prop { font-size:11px; color:var(--muted); margin-top:2px; }
.req-badge { font-size:10px; letter-spacing:0.06em; text-transform:uppercase; padding:3px 9px; border-radius:2px; flex-shrink:0; }
.rb-PENDING   { background:rgba(201,168,76,0.12); color:var(--gold); }
.rb-CONTACTED { background:rgba(91,155,213,0.12); color:var(--info); }
.rb-APPROVED  { background:rgba(76,175,128,0.12); color:var(--success); }
.rb-REJECTED  { background:rgba(224,80,80,0.1);   color:var(--danger); }
.req-meta { display:flex; gap:12px; font-size:11px; color:var(--dim); flex-wrap:wrap; margin-bottom:7px; }
.req-actions { display:flex; gap:6px; }
.rbtn { font-size:11px; padding:4px 10px; border-radius:var(--r); cursor:pointer; border:1px solid var(--border); background:var(--dark4); color:var(--muted); transition:all .2s; }
.rbtn:hover { border-color:var(--border-h); color:var(--text); }
.rbtn.contact { border-color:rgba(91,155,213,0.4); color:var(--info); background:rgba(91,155,213,0.07); }
.rbtn.approve { border-color:rgba(76,175,128,0.4); color:var(--success); background:rgba(76,175,128,0.07); }
.rbtn.reject  { border-color:rgba(224,80,80,0.3);  color:var(--danger);  background:rgba(224,80,80,0.06); }
.empty-box { text-align:center; padding:3rem 1rem; color:var(--dim); font-size:13px; }
.empty-box div:first-child { font-size:28px; opacity:0.2; margin-bottom:8px; }

/* Notification toast */
.notif-toast { position:fixed; bottom:2rem; right:2rem; z-index:600; background:var(--dark3); border:1px solid var(--gold); border-radius:var(--r-lg); padding:1rem 1.2rem 1rem 1rem; max-width:320px; animation:toastIn .35s cubic-bezier(.22,.68,0,1.2); }
@keyframes toastIn { from{transform:translateY(60px);opacity:0} to{transform:translateY(0);opacity:1} }
.notif-hd { display:flex; align-items:center; gap:8px; margin-bottom:5px; }
.notif-pulse { width:8px; height:8px; border-radius:50%; background:var(--gold); animation:pulse 1.4s infinite; }
@keyframes pulse { 0%,100%{opacity:1}50%{opacity:0.3} }
.notif-title { font-size:13px; font-weight:500; }
.notif-body  { font-size:12px; color:var(--muted); line-height:1.5; }
.notif-close { position:absolute; top:8px; right:10px; background:none; border:none; color:var(--dim); font-size:18px; cursor:pointer; line-height:1; }

@media(max-width:1000px){ .metrics{grid-template-columns:repeat(2,1fr);} .two-col{grid-template-columns:1fr;} .chat-inbox{height:400px;} }
`;

function nowTime() {
  return new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
}

export default function OwnerDashboard() {
  const { user } = useAuth();

  // Overview data
  const [properties, setProperties] = useState([]);
  const [requests,   setRequests]   = useState([]);
  const [activeTab,  setActiveTab]  = useState('overview'); // 'overview' | 'chat' | 'requests'

  // Chat state
  const [conversations, setConversations] = useState({}); // { roomId: { messages:[], userInfo, unread } }
  const [activeRoom,    setActiveRoom]    = useState(null);
  const [inputMsg,      setInputMsg]      = useState('');
  const [wsReady,       setWsReady]       = useState(false);
  const stompRef   = useRef(null);
  const msgsEnd    = useRef(null);

  // Notifications
  const [toasts, setToasts] = useState([]); // array of { id, title, body, type }

  const showToast = (title, body, type='purchase') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, body, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 6000);
  };

  // Load initial data + connect WS
  useEffect(() => {
    if (!user) return;
    propertyService.getMyProperties().then(setProperties).catch(() => {});
    propertyService.getOwnerRequests(user.userId).then(setRequests).catch(() => {});

    // Load chat history for all owned properties
    // We'll load on demand when a conv is clicked, but subscribe to all rooms now
    const client = new Client({
      webSocketFactory: () => new SockJS(`${BASE_URL}/ws`),
      reconnectDelay: 4000,
      onConnect: () => {
        setWsReady(true);

        // Subscribe to purchase notifications
        client.subscribe(`/topic/owner/${user.userId}/notifications`, (frame) => {
          const notif = JSON.parse(frame.body);
          setRequests(prev => {
            if (prev.find(r => r.id === notif.request?.id)) return prev;
            return [notif.request, ...prev];
          });
          showToast('🏠 New Purchase Request!', notif.message, 'purchase');
        });

        // Subscribe to chat rooms for each property dynamically
        // We store incoming messages keyed by roomId
        // We'll subscribe to a wildcard-like pattern by subscribing per property
        propertyService.getMyProperties().then(props => {
          props.forEach(p => {
            const roomId = `property_${p.id}`;
            client.subscribe(`/topic/chat/${roomId}`, (frame) => {
              const msg = JSON.parse(frame.body);
              const isMe = msg.senderEmail === user.email;

              setConversations(prev => {
                const existing = prev[roomId] || { messages:[], userInfo: { name: msg.senderName, email: msg.senderEmail }, unread: 0, propertyTitle: p.title };
                const alreadyThere = existing.messages.find(m => m.id === msg.id);
                if (alreadyThere) return prev;
                return {
                  ...prev,
                  [roomId]: {
                    ...existing,
                    userInfo: isMe ? existing.userInfo : { name: msg.senderName, email: msg.senderEmail },
                    messages: [...existing.messages, {
                      id:   msg.id,
                      from: isMe ? 'me' : 'user',
                      text: msg.content,
                      senderName: msg.senderName,
                      time: new Date(msg.sentAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
                    }],
                    unread: isMe ? existing.unread : (existing.unread || 0) + 1,
                    propertyTitle: p.title,
                  }
                };
              });

              // Show toast notification for incoming message from user
              if (!isMe) {
                setActiveTab(tab => {
                  // Only toast if not already on chat tab looking at this room
                  showToast(`💬 ${msg.senderName}`, `"${msg.content.slice(0,60)}${msg.content.length>60?'…':''}"`, 'chat');
                  return tab;
                });
              }
            });

            // Load history for this room
            propertyService.getChatHistory(roomId).then(history => {
              if (history.length === 0) return;
              setConversations(prev => {
                const existing = prev[roomId] || { messages:[], userInfo:{}, unread:0, propertyTitle: p.title };
                const mapped = history.map(m => ({
                  id:   m.id,
                  from: m.senderEmail === user.email ? 'me' : 'user',
                  text: m.content,
                  senderName: m.senderName,
                  time: new Date(m.sentAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }),
                }));
                // Find user info from first non-owner message
                const userMsg = history.find(m => m.senderEmail !== user.email);
                return {
                  ...prev,
                  [roomId]: {
                    ...existing,
                    messages: mapped,
                    unread: 0,
                    propertyTitle: p.title,
                    userInfo: userMsg ? { name: userMsg.senderName, email: userMsg.senderEmail } : existing.userInfo,
                  }
                };
              });
            }).catch(() => {});
          });
        }).catch(() => {});
      },
      onDisconnect: () => setWsReady(false),
    });

    client.activate();
    stompRef.current = client;

    return () => { client.deactivate(); };
  }, [user]);

  // Scroll to bottom when active room messages change
  useEffect(() => {
    msgsEnd.current?.scrollIntoView({ behavior:'smooth' });
  }, [conversations, activeRoom]);

  const sendMsg = () => {
    const content = inputMsg.trim();
    if (!content || !wsReady || !activeRoom || !stompRef.current) return;
    setInputMsg('');
    stompRef.current.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({
        roomId:      activeRoom,
        senderEmail: user.email,
        senderName:  user.name,
        senderRole:  'OWNER',
        content,
      }),
    });
  };

  const openRoom = (roomId) => {
    setActiveRoom(roomId);
    // Clear unread
    setConversations(prev => ({
      ...prev,
      [roomId]: { ...prev[roomId], unread: 0 }
    }));
  };

  const updateStatus = async (id, status) => {
    await propertyService.updateRequestStatus(id, status);
    setRequests(prev => prev.map(r => r.id===id ? {...r, status} : r));
  };

  const totalUnread   = Object.values(conversations).reduce((s,c) => s + (c.unread||0), 0);
  const pendingReqs   = requests.filter(r => r.status==='PENDING').length;
  const convList      = Object.entries(conversations).filter(([,c]) => c.messages.length > 0);
  const activeConv    = activeRoom ? conversations[activeRoom] : null;
  const userInitials  = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || 'U';
  const statusTag     = { AVAILABLE:'tag-green', OCCUPIED:'tag-blue', MAINTENANCE:'tag-gold', SOLD:'tag-red' };

  return (
    <>
      <style>{css}</style>
      <Navbar />

      {/* Toast notifications */}
      {toasts.map((t, i) => (
        <div key={t.id} className="notif-toast" style={{ bottom: `${2 + i * 5.5}rem` }}>
          <button className="notif-close" onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}>×</button>
          <div className="notif-hd">
            <div className="notif-pulse"/>
            <div className="notif-title">{t.title}</div>
          </div>
          <div className="notif-body">{t.body}</div>
          {t.type === 'chat' && (
            <button onClick={() => { setActiveTab('chat'); setToasts(prev => prev.filter(x => x.id !== t.id)); }}
              style={{marginTop:'8px',fontSize:'11px',color:'var(--gold)',background:'none',border:'none',cursor:'pointer',padding:0}}>
              Open Chat →
            </button>
          )}
        </div>
      ))}

      <div className="dash-shell">
        <div className="dash-inner">
          <div className="dash-hd">
            <div>
              <h1>Owner Dashboard</h1>
              <p>Welcome back, {user?.name}</p>
            </div>
            <Link to="/owner/properties/add" className="btn-add">+ Add Property</Link>
          </div>

          {/* Metrics */}
          <div className="metrics">
            <div className="metric accent">
              <div className="metric-lbl">Properties</div>
              <div className="metric-val">{properties.length}</div>
              <div className="metric-sub">Total listings</div>
            </div>
            <div className="metric">
              <div className="metric-lbl">Available</div>
              <div className="metric-val" style={{color:'var(--success)'}}>{properties.filter(p=>p.status==='AVAILABLE').length}</div>
              <div className="metric-sub">Open for rent</div>
            </div>
            <div className="metric">
              <div className="metric-lbl">Chat Messages</div>
              <div className="metric-val" style={{color: totalUnread>0?'var(--gold)':'var(--text)'}}>{totalUnread}</div>
              <div className="metric-sub">Unread from users</div>
            </div>
            <div className="metric">
              <div className="metric-lbl">Purchase Requests</div>
              <div className="metric-val" style={{color: pendingReqs>0?'var(--gold)':'var(--text)'}}>{requests.length}</div>
              <div className="metric-sub">{pendingReqs} pending</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="dash-tabs">
            <button className={`dash-tab ${activeTab==='overview'?'active':''}`} onClick={() => setActiveTab('overview')}>
              ◈ Overview
            </button>
            <button className={`dash-tab ${activeTab==='chat'?'active':''}`} onClick={() => setActiveTab('chat')}>
              💬 Chat Inbox
              {totalUnread > 0 && <span className="notif-count">{totalUnread}</span>}
            </button>
            <button className={`dash-tab ${activeTab==='requests'?'active':''}`} onClick={() => setActiveTab('requests')}>
              🏠 Purchase Requests
              {pendingReqs > 0 && <span className="notif-count">{pendingReqs}</span>}
            </button>
          </div>

          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'overview' && (
            <div className="two-col">
              <div className="card">
                <div className="card-hd">
                  <span className="card-title">My Properties</span>
                  <Link to="/owner/properties" style={{fontSize:'12px',color:'var(--gold)'}}>View all →</Link>
                </div>
                <table>
                  <thead><tr><th>Property</th><th>Type</th><th>Status</th><th>Price</th></tr></thead>
                  <tbody>
                    {properties.length === 0 ? (
                      <tr><td colSpan="4" style={{textAlign:'center',color:'var(--dim)',padding:'2rem'}}>No properties yet</td></tr>
                    ) : properties.slice(0,6).map(p => (
                      <tr key={p.id}>
                        <td>
                          <div style={{fontWeight:500}}>{p.title}</div>
                          <div style={{fontSize:'11px',color:'var(--dim)'}}>{p.address?.split(',')[0]}</div>
                        </td>
                        <td><span className="tag tag-blue">{p.type?.replace('_',' ')}</span></td>
                        <td><span className={`tag ${statusTag[p.status]||'tag-gold'}`}>{p.status}</span></td>
                        <td style={{fontFamily:"'Playfair Display',serif"}}>${Number(p.price).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Quick summary panels */}
              <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                {/* Recent chat */}
                <div className="card">
                  <div className="card-hd">
                    <span className="card-title">Recent Chats</span>
                    <button onClick={() => setActiveTab('chat')} style={{fontSize:'12px',color:'var(--gold)',background:'none',border:'none',cursor:'pointer'}}>Open inbox →</button>
                  </div>
                  {convList.length === 0 ? (
                    <div className="empty-box"><div>💬</div>No chats yet</div>
                  ) : convList.slice(0,3).map(([roomId, conv]) => (
                    <div key={roomId} style={{padding:'10px 14px',borderBottom:'1px solid rgba(201,168,76,0.06)',cursor:'pointer'}}
                      onClick={() => { setActiveTab('chat'); openRoom(roomId); }}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <div style={{fontSize:'13px',fontWeight:500}}>{conv.userInfo?.name || 'User'}</div>
                        {conv.unread > 0 && <span style={{background:'var(--gold)',color:'var(--dark)',fontSize:'10px',fontWeight:700,padding:'2px 7px',borderRadius:'10px'}}>{conv.unread}</span>}
                      </div>
                      <div style={{fontSize:'11px',color:'var(--dim)',marginTop:'2px'}}>{conv.propertyTitle}</div>
                      <div style={{fontSize:'11px',color:'var(--muted)',marginTop:'3px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
                        {conv.messages[conv.messages.length-1]?.text}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent purchase requests */}
                <div className="card">
                  <div className="card-hd">
                    <span className="card-title">Recent Requests</span>
                    <button onClick={() => setActiveTab('requests')} style={{fontSize:'12px',color:'var(--gold)',background:'none',border:'none',cursor:'pointer'}}>View all →</button>
                  </div>
                  {requests.length === 0 ? (
                    <div className="empty-box"><div>📬</div>No requests yet</div>
                  ) : requests.slice(0,3).map(r => (
                    <div key={r.id} style={{padding:'10px 14px',borderBottom:'1px solid rgba(201,168,76,0.06)'}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                        <div style={{fontSize:'13px',fontWeight:500}}>{r.buyerName}</div>
                        <span className={`req-badge rb-${r.status}`}>{r.status}</span>
                      </div>
                      <div style={{fontSize:'11px',color:'var(--dim)',marginTop:'2px'}}>{r.propertyTitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── CHAT INBOX TAB ── */}
          {activeTab === 'chat' && (
            <div className="card" style={{overflow:'hidden'}}>
              <div className="card-hd">
                <span className="card-title">Chat Inbox</span>
                <div style={{display:'flex',alignItems:'center',gap:6,fontSize:'12px',color:wsReady?'var(--success)':'var(--danger)'}}>
                  <div className={`ws-dot ${wsReady?'':'off'}`} style={{width:7,height:7,borderRadius:'50%',background:wsReady?'var(--success)':'var(--danger)'}}/>
                  {wsReady ? 'Live' : 'Connecting…'}
                </div>
              </div>
              <div className="chat-inbox">
                {/* Conversations sidebar */}
                <div className="chat-sidebar">
                  <div className="chat-sidebar-hd">Conversations</div>
                  {convList.length === 0 ? (
                    <div className="chat-empty-sidebar">
                      No messages yet.<br/>Users will appear here when they chat with you.
                    </div>
                  ) : convList.map(([roomId, conv]) => (
                    <div key={roomId}
                      className={`conv-item ${activeRoom===roomId?'active':''} ${conv.unread>0?'unread':''}`}
                      onClick={() => openRoom(roomId)}>
                      <div className="conv-name">
                        {conv.userInfo?.name || 'User'}
                        {conv.unread > 0 && <span className="unread-dot"/>}
                      </div>
                      <div className="conv-prop">{conv.propertyTitle}</div>
                      <div className="conv-preview">
                        {conv.messages[conv.messages.length-1]?.text}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chat window */}
                {activeConv ? (
                  <div className="chat-window">
                    <div className="chat-win-hd">
                      <div className="chat-win-av">{userInitials(activeConv.userInfo?.name)}</div>
                      <div>
                        <div className="chat-win-name">{activeConv.userInfo?.name || 'User'}</div>
                        <div className="chat-win-sub">{activeConv.propertyTitle}</div>
                      </div>
                      <div className="ws-pill">
                        <div className={`ws-dot ${wsReady?'':'off'}`}/>
                        <span style={{fontSize:'10px',color:wsReady?'var(--success)':'var(--danger)'}}>{wsReady?'Live':'Offline'}</span>
                      </div>
                    </div>

                    <div className="chat-msgs">
                      {activeConv.messages.map((m, i) => (
                        <div key={m.id || i} className={`msg-row ${m.from==='me'?'me':''}`}>
                          <div className={`msg-av ${m.from==='me'?'me':'user'}`}>
                            {m.from==='me' ? userInitials(user?.name) : userInitials(m.senderName)}
                          </div>
                          <div className="msg-content">
                            <div className={`bubble ${m.from==='me'?'me':'user'}`}>{m.text}</div>
                            <div className="msg-time">{m.time}</div>
                          </div>
                        </div>
                      ))}
                      <div ref={msgsEnd}/>
                    </div>

                    <div className="chat-footer">
                      <input className="chat-input-f"
                        placeholder={wsReady ? 'Reply to user…' : 'Connecting…'}
                        value={inputMsg}
                        onChange={e => setInputMsg(e.target.value)}
                        onKeyDown={e => e.key==='Enter' && sendMsg()}
                        disabled={!wsReady}
                      />
                      <button className="chat-send" onClick={sendMsg} disabled={!wsReady || !inputMsg.trim()}>➤</button>
                    </div>
                  </div>
                ) : (
                  <div className="chat-no-conv">
                    <div className="chat-no-conv-icon">💬</div>
                    <div style={{fontSize:'13px'}}>Select a conversation to reply</div>
                    <div style={{fontSize:'11px',color:'var(--dim)',textAlign:'center',maxWidth:'180px',lineHeight:1.6}}>
                      When users message you about a property, they'll appear in the left panel
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── PURCHASE REQUESTS TAB ── */}
          {activeTab === 'requests' && (
            <div className="card">
              <div className="card-hd">
                <span className="card-title">All Purchase Requests</span>
                <span style={{fontSize:'12px',color:'var(--muted)'}}>{requests.length} total · {pendingReqs} pending</span>
              </div>
              {requests.length === 0 ? (
                <div className="empty-box"><div>📬</div>No purchase requests yet.<br/>They'll appear here in real time when users submit them.</div>
              ) : (
                <div className="req-list">
                  {requests.map(r => (
                    <div key={r.id} className={`req-item ${r.status==='PENDING'?'new':''}`}>
                      <div className="req-top">
                        <div>
                          <div className="req-name">{r.buyerName}</div>
                          <div className="req-prop">📍 {r.propertyTitle}</div>
                        </div>
                        <span className={`req-badge rb-${r.status}`}>{r.status}</span>
                      </div>
                      <div className="req-meta">
                        <span>✉ {r.buyerEmail}</span>
                        <span>📞 {r.buyerPhone}</span>
                        {r.moveInDate && <span>📅 {r.moveInDate}</span>}
                        <span style={{color:'var(--dim)',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px'}}>#{r.referenceCode}</span>
                      </div>
                      <div className="req-actions">
                        {r.status === 'PENDING' && (
                          <button className="rbtn contact" onClick={() => updateStatus(r.id,'CONTACTED')}>Mark Contacted</button>
                        )}
                        {(r.status==='PENDING'||r.status==='CONTACTED') && (
                          <button className="rbtn approve" onClick={() => updateStatus(r.id,'APPROVED')}>Approve</button>
                        )}
                        {r.status!=='REJECTED'&&r.status!=='APPROVED' && (
                          <button className="rbtn reject" onClick={() => updateStatus(r.id,'REJECTED')}>Reject</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
