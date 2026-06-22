import React from 'react';
import { useNavigate } from 'react-router-dom';

const styles = `
.prop-card {
  background: var(--dark3);
  border: 1px solid var(--border);
  border-radius: var(--r-lg);
  overflow: hidden;
  transition: border-color .2s, transform .2s;
  cursor: pointer;
}
.prop-card:hover { border-color: var(--border-h); transform: translateY(-3px); }
.prop-card-img {
  width: 100%; height: 190px;
  background: var(--dark4);
  display: flex; align-items: center; justify-content: center;
  position: relative; overflow: hidden;
}
.prop-card-img img { width:100%; height:100%; object-fit:cover; }
.prop-card-img-placeholder {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 8px; width:100%; height:100%;
  background: linear-gradient(135deg, var(--dark4), var(--dark5));
}
.prop-card-img-placeholder .ph-emoji { font-size: 32px; opacity: 0.4; }
.prop-card-img-placeholder .ph-lbl {
  font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase;
  color: var(--dim);
}
.type-badge {
  position: absolute; top: 12px; left: 12px;
  background: rgba(11,11,11,0.85);
  border: 1px solid var(--border-h);
  color: var(--gold); font-size: 10px;
  letter-spacing: 0.1em; text-transform: uppercase;
  padding: 4px 10px; border-radius: 2px;
}
.status-badge {
  position: absolute; top: 12px; right: 12px;
  font-size: 10px; letter-spacing: 0.08em;
  text-transform: uppercase; padding: 4px 10px; border-radius: 2px;
}
.status-AVAILABLE  { background:rgba(76,175,128,0.14); color:var(--success); border:1px solid rgba(76,175,128,0.3); }
.status-OCCUPIED   { background:rgba(91,155,213,0.12); color:var(--info);    border:1px solid rgba(91,155,213,0.25); }
.status-MAINTENANCE{ background:rgba(201,168,76,0.1);  color:var(--gold);    border:1px solid var(--border-h); }
.status-SOLD       { background:rgba(224,80,80,0.1);   color:var(--danger);  border:1px solid rgba(224,80,80,0.25); }
.prop-card-body { padding: 1.1rem 1.2rem; }
.prop-card-title {
  font-family: 'Playfair Display', serif;
  font-size: 16px; font-weight: 500;
  margin-bottom: 3px; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis;
}
.prop-card-addr {
  font-size: 12px; color: var(--muted);
  margin-bottom: 10px; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis;
}
.prop-card-price {
  font-family: 'Playfair Display', serif;
  font-size: 20px; color: var(--gold);
  margin-bottom: 10px;
}
.prop-card-price small {
  font-family: 'DM Sans', sans-serif;
  font-size: 11px; color: var(--dim);
}
.prop-card-stats {
  display: flex; gap: 14px; flex-wrap: wrap;
  font-size: 12px; color: var(--muted);
  border-top: 1px solid var(--border);
  padding-top: 10px;
}
.prop-stat { display: flex; align-items: center; gap: 4px; }
`;

const typeEmoji = { RESIDENTIAL: '🏠', COMMERCIAL: '🏢', MIXED_USE: '🏬' };

export default function PropertyCard({ property, actions }) {
  const navigate = useNavigate();

  const handleClick = () => navigate(`/properties/${property.id}`);

  return (
    <>
      <style>{styles}</style>
      <div className="prop-card" onClick={actions ? undefined : handleClick}>
        <div className="prop-card-img">
          {property.imageUrls?.length > 0 ? (
            <img src={`http://localhost:8080${property.imageUrls[0]}`} alt={property.title} />
          ) : (
            <div className="prop-card-img-placeholder">
              <span className="ph-emoji">{typeEmoji[property.type] || '🏠'}</span>
              <span className="ph-lbl">{property.type?.replace('_',' ')}</span>
            </div>
          )}
          <span className="type-badge">{property.type?.replace('_',' ')}</span>
          <span className={`status-badge status-${property.status}`}>{property.status}</span>
        </div>

        <div className="prop-card-body">
          <div className="prop-card-title">{property.title}</div>
          <div className="prop-card-addr">📍 {property.address}</div>
          <div className="prop-card-price">
            ${Number(property.price).toLocaleString()}
            <small> /mo</small>
          </div>
          <div className="prop-card-stats">
            {property.areaSqft && <span className="prop-stat">⬜ {property.areaSqft} sqft</span>}
            {property.bedrooms  && <span className="prop-stat">🛏 {property.bedrooms} bed</span>}
            {property.bathrooms && <span className="prop-stat">🚿 {property.bathrooms} bath</span>}
          </div>
          {actions && (
            <div style={{display:'flex',gap:'8px',marginTop:'12px'}}>
              {actions}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
