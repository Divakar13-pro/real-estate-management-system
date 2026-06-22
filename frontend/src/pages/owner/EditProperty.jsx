import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { propertyService } from '../../services/propertyService';

const css = `
.form-shell { padding-top:var(--nav-h); min-height:100vh; }
.form-inner { max-width:800px; margin:0 auto; padding:2.5rem 2rem; }
.form-hd { margin-bottom:2rem; }
.form-hd h1 { font-size:26px; }
.form-hd p  { font-size:13px; color:var(--muted); margin-top:4px; }
.form-card { background:var(--dark3); border:1px solid var(--border); border-radius:var(--r-lg); padding:2rem; }
.form-section { margin-bottom:1.8rem; padding-bottom:1.8rem; border-bottom:1px solid var(--border); }
.form-section:last-of-type { border-bottom:none; margin-bottom:0; padding-bottom:0; }
.form-section-title { font-size:12px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--gold); margin-bottom:1.2rem; }
.form-row { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
.field { margin-bottom:1rem; }
.field-lbl { display:block; font-size:11px; font-weight:500; letter-spacing:0.1em; text-transform:uppercase; color:var(--muted); margin-bottom:7px; }
.form-actions { display:flex; gap:12px; justify-content:flex-end; margin-top:1.5rem; }
.btn-cancel { background:var(--dark4); border:1px solid var(--border); color:var(--muted); padding:11px 24px; border-radius:var(--r); font-size:13px; transition:all .2s; }
.btn-cancel:hover { border-color:var(--border-h); color:var(--text); }
.btn-save { background:var(--gold); border:none; color:var(--dark); padding:11px 28px; border-radius:var(--r); font-size:13px; font-weight:500; letter-spacing:0.04em; transition:all .2s; }
.btn-save:hover { background:#dbb95c; }
.btn-save:disabled { opacity:.6; cursor:not-allowed; }
.alert-err { background:rgba(224,80,80,0.08); border:1px solid rgba(224,80,80,0.25); border-radius:var(--r); padding:10px 14px; font-size:13px; color:var(--danger); margin-bottom:1.2rem; display:none; }
.alert-err.show { display:block; }
.alert-ok { background:rgba(76,175,128,0.08); border:1px solid rgba(76,175,128,0.25); border-radius:var(--r); padding:10px 14px; font-size:13px; color:var(--success); margin-bottom:1.2rem; display:none; }
.alert-ok.show { display:block; }
.existing-imgs { display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
.existing-img { width:80px; height:80px; border-radius:var(--r); object-fit:cover; border:1px solid var(--border); }
.upload-zone { border:2px dashed var(--border); border-radius:var(--r); padding:1.5rem; text-align:center; cursor:pointer; transition:all .2s; }
.upload-zone:hover { border-color:var(--gold); }
.upload-zone input { display:none; }
@media(max-width:600px){ .form-row { grid-template-columns:1fr; } }
`;

export default function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title:'', description:'', type:'RESIDENTIAL',
    price:'', address:'', areaSqft:'', bedrooms:'', bathrooms:''
  });
  const [existingImages, setExistingImages] = useState([]);
  const [files, setFiles]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError]   = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    propertyService.getById(id).then(p => {
      setForm({
        title: p.title || '',
        description: p.description || '',
        type: p.type || 'RESIDENTIAL',
        price: p.price || '',
        address: p.address || '',
        areaSqft: p.areaSqft || '',
        bedrooms: p.bedrooms || '',
        bathrooms: p.bathrooms || '',
      });
      setExistingImages(p.imageUrls || []);
    }).catch(() => setError('Failed to load property.'))
      .finally(() => setFetching(false));
  }, [id]);

  const set = k => e => setForm(f => ({...f, [k]: e.target.value}));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.title || !form.price || !form.address) {
      setError('Title, price, and address are required.'); return;
    }
    setLoading(true);
    try {
      await propertyService.update(id, {
        ...form,
        price: parseFloat(form.price),
        areaSqft: form.areaSqft ? parseInt(form.areaSqft) : null,
        bedrooms: form.bedrooms ? parseInt(form.bedrooms) : null,
        bathrooms: form.bathrooms ? parseInt(form.bathrooms) : null,
      });

      if (files.length > 0) {
        const fd = new FormData();
        files.forEach(f => fd.append('files', f));
        await propertyService.uploadImages(id, fd);
      }

      setSuccess('Property updated successfully!');
      setTimeout(() => navigate('/owner/properties'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <>
      <Navbar />
      <div style={{paddingTop:'var(--nav-h)',display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh',color:'var(--muted)'}}>
        Loading property…
      </div>
    </>
  );

  return (
    <>
      <style>{css}</style>
      <Navbar />
      <div className="form-shell">
        <div className="form-inner">
          <div className="form-hd">
            <h1>Edit Property</h1>
            <p>Update your property listing details</p>
          </div>

          <form className="form-card" onSubmit={handleSubmit}>
            <div className={`alert-err ${error?'show':''}`}>{error}</div>
            <div className={`alert-ok ${success?'show':''}`}>{success}</div>

            <div className="form-section">
              <div className="form-section-title">Basic Information</div>
              <div className="field">
                <label className="field-lbl">Property Title</label>
                <input placeholder="e.g. Luxury Penthouse Suite" value={form.title} onChange={set('title')}/>
              </div>
              <div className="form-row">
                <div className="field">
                  <label className="field-lbl">Property Type</label>
                  <select value={form.type} onChange={set('type')}>
                    <option value="RESIDENTIAL">Residential</option>
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="MIXED_USE">Mixed Use</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-lbl">Monthly Price ($)</label>
                  <input type="number" placeholder="5000" value={form.price} onChange={set('price')}/>
                </div>
              </div>
              <div className="field">
                <label className="field-lbl">Description</label>
                <textarea rows="3" placeholder="Describe the property…" value={form.description} onChange={set('description')} style={{resize:'vertical'}}/>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-title">Location</div>
              <div className="field">
                <label className="field-lbl">Full Address</label>
                <input placeholder="123 Main St, New York, NY 10001" value={form.address} onChange={set('address')}/>
              </div>
              <div style={{fontSize:'12px',color:'var(--dim)',marginTop:'-4px'}}>
                📍 Coordinates auto-updated via Google Maps API on save
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-title">Property Details</div>
              <div className="form-row">
                <div className="field">
                  <label className="field-lbl">Area (sqft)</label>
                  <input type="number" placeholder="1200" value={form.areaSqft} onChange={set('areaSqft')}/>
                </div>
                <div className="field">
                  <label className="field-lbl">Bedrooms</label>
                  <input type="number" placeholder="3" value={form.bedrooms} onChange={set('bedrooms')}/>
                </div>
              </div>
              <div className="field" style={{maxWidth:'48%'}}>
                <label className="field-lbl">Bathrooms</label>
                <input type="number" placeholder="2" value={form.bathrooms} onChange={set('bathrooms')}/>
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-title">Images</div>
              {existingImages.length > 0 && (
                <>
                  <div style={{fontSize:'11px',color:'var(--muted)',marginBottom:'8px',letterSpacing:'0.06em',textTransform:'uppercase'}}>Current Images</div>
                  <div className="existing-imgs">
                    {existingImages.map((url,i) => (
                      <img key={i} src={`http://localhost:8080${url}`} alt="" className="existing-img"/>
                    ))}
                  </div>
                </>
              )}
              <label className="upload-zone">
                <input type="file" accept="image/*" multiple onChange={e => setFiles(Array.from(e.target.files))}/>
                <div style={{fontSize:'24px',opacity:0.4}}>🖼</div>
                <div style={{fontSize:'13px',color:'var(--muted)',marginTop:'6px'}}>
                  {files.length > 0 ? `${files.length} new image(s) selected` : 'Click to add more images'}
                </div>
              </label>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => navigate('/owner/properties')}>Cancel</button>
              <button type="submit" className="btn-save" disabled={loading}>
                {loading ? 'Saving…' : '✦ Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
