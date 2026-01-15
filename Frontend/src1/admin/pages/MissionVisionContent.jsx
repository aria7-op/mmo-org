import React, { useEffect, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import MissionVisionFormModal from '../components/MissionVisionFormModal';
import { draftManager } from '../../utils/draftManager';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { getMissionVision, updateMissionVision } from '../../services/organizationProfile.service';
import { useQueryClient } from '@tanstack/react-query';

// Helpers to map between UI language keys (en, dr, ps) and API keys (en, per, ps)
const toUiLangs = (obj = {}) => ({ en: obj?.en || '', dr: obj?.per || obj?.dr || '', ps: obj?.ps || '' });
const toApiLangs = (obj = {}) => ({ en: obj?.en || '', per: obj?.dr || obj?.per || '', ps: obj?.ps || '' });

const LangTabs = ({ lang, setLang }) => (
  <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
    {['en','dr','ps'].map(code => (
      <button key={code} onClick={() => setLang(code)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #ddd', background: lang===code?'#0f68bb':'#fff', color: lang===code?'#fff':'#333', cursor: 'pointer' }}>{code.toUpperCase()}</button>
    ))}
  </div>
);

const MissionVisionContent = () => {
  const { t, i18n } = useTranslation();
  const [lang, setLang] = useState('en');
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ mission: {en:'',dr:'',ps:''}, vision: {en:'',dr:'',ps:''}, summary: {en:'',dr:'',ps:''} });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [modals, setModals] = useState(() => {
    try {
      const saved = localStorage.getItem('mv-modal-instances');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getMissionVision();
        setForm({
          mission: toUiLangs(data?.mission) || {en:'',dr:'',ps:''},
          vision: toUiLangs(data?.vision) || {en:'',dr:'',ps:''},
          summary: toUiLangs(data?.summary) || {en:'',dr:'',ps:''}
        });
      } catch (e) {
        setError(e?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: { ...prev[field], [lang]: value } }));
  };

  const onSave = async () => {
    try {
      setSaving(true);
      setError(null);
      // Map UI langs (dr) to API langs (per) before saving
      const payload = {
        mission: toApiLangs(form.mission),
        vision: toApiLangs(form.vision),
        summary: toApiLangs(form.summary),
      };
      await updateMissionVision(payload);
      // Invalidate public cache for mission/vision
      queryClient.invalidateQueries({ queryKey: ['organizationProfile','missionVision'] });
      toast.success('Mission & Vision saved');
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || 'Save failed';
      setError(msg);
      toast.error(`Save failed: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-mission-vision-content">
        <h1 style={{ fontSize: 24, marginBottom: 16 }}>About - Mission & Vision</h1>
        <div style={{ display:'flex', gap:8, marginBottom: 12 }}>
          <button type="button" onClick={async () => {
            try {
              const data = await getMissionVision();
              const id = `mv-modal-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
              const instance = { id, mode: data ? 'edit' : 'create', minimized: false, data };
              setModals(prev => { const next = [...prev, instance]; localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; });
            } catch(e) { console.error(e); }
          }} style={{ padding:'8px 12px', background:'#0f68bb', color:'#fff', border:'none', borderRadius:6, cursor:'pointer' }}>Open Modal</button>
        </div>
        {loading ? (
          <div>Loading...</div>
        ) : (
          <div style={{ background:'#fff', padding: 16, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            {/* Read-only preview; editing happens in modal */}
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign:'left', borderBottom:'1px solid #e5e7eb', padding:'8px 6px' }}>Field</th>
                    <th style={{ textAlign:'left', borderBottom:'1px solid #e5e7eb', padding:'8px 6px' }}>EN</th>
                    <th style={{ textAlign:'left', borderBottom:'1px solid #e5e7eb', padding:'8px 6px' }}>DR</th>
                    <th style={{ textAlign:'left', borderBottom:'1px solid #e5e7eb', padding:'8px 6px' }}>PS</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6', fontWeight:600 }}>Mission</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.mission?.en}</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.mission?.dr}</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.mission?.ps}</td>
                  </tr>
                  <tr>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6', fontWeight:600 }}>Vision</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.vision?.en}</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.vision?.dr}</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.vision?.ps}</td>
                  </tr>
                  <tr>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6', fontWeight:600 }}>Summary</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.summary?.en}</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.summary?.dr}</td>
                    <td style={{ padding:'8px 6px', borderBottom:'1px solid #f3f4f6' }}>{form.summary?.ps}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

        {/* Draft tray and modal instances */}
        {(() => {
          const minimized = modals.filter(m => m.minimized);
          const draftList = draftManager.getAllDrafts().filter(d => d.modalId?.startsWith('mv-'));
          const openIds = new Set(modals.map(m => m.id));
          const draftsNotOpen = draftList.filter(d => !openIds.has(d.modalId));
          if (minimized.length === 0 && draftsNotOpen.length === 0) return null;
          return (
            <div style={{ position:'fixed', bottom:0, left:0, right:0, background:'#f8f9fa', borderTop:'1px solid #e3e8ef', padding:'8px 12px', display:'flex', flexWrap:'wrap', gap:8, zIndex:9999 }}>
              <button onClick={() => {
                try {
                  const all = draftList;
                  const unsaved = new Set(all.filter(d => !d?.data?._id).map(d => d.modalId));
                  minimized.forEach(m => { if (!draftManager.loadDraft(m.id)) unsaved.add(m.id); });
                  unsaved.forEach(id => { try { draftManager.deleteDraft(id); } catch {} });
                  setModals(prev => prev.filter(m => !unsaved.has(m.id)));
                  localStorage.setItem('mv-modal-instances', JSON.stringify(modals.filter(m => !unsaved.has(m.id))));
                } catch {}
              }} style={{ padding:'6px 10px', borderRadius:8, border:'1px solid #e3e8ef', background:'#fff' }} title="Clear unsaved drafts">
                <i className="fas fa-eraser" style={{ marginRight:6 }}></i> Clear unsaved
              </button>
              {minimized.length > 0 && (
                <button onClick={() => setModals(prev => { const next = prev.map(x => x.minimized ? { ...x, minimized:false } : x); localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; })} style={{ padding:'6px 10px', borderRadius:8, border:'1px solid #e3e8ef', background:'#fff' }} title="Restore all">
                  <i className="fas fa-window-restore" style={{ marginRight:6 }}></i> Restore all
                </button>
              )}
              {(minimized.length > 0 || draftsNotOpen.length > 0) && (
                <button onClick={() => { try { draftList.forEach(d => draftManager.deleteDraft(d.modalId)); } catch {}; setModals([]); localStorage.setItem('mv-modal-instances', JSON.stringify([])); }} style={{ padding:'6px 10px', borderRadius:8, border:'1px solid #e3e8ef', background:'#fff', color:'#c00' }} title="Clear all drafts">
                  <i className="fas fa-trash" style={{ marginRight:6 }}></i> Clear all
                </button>
              )}

              {minimized.map(m => (
                <button key={m.id} onClick={() => setModals(prev => { const next = prev.map(x => x.id === m.id ? { ...x, minimized:false } : x); localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; })} style={{ padding:'8px 12px', borderRadius:8, border:'1px solid #e3e8ef', background:'#fff' }} title="Restore draft">
                  <i className="fas fa-window-restore" style={{ marginRight:8 }}></i> Mission & Vision Draft
                </button>
              ))}

              {draftsNotOpen.map(d => (
                <div key={d.modalId} style={{ position:'relative', display:'inline-flex' }}>
                  <button onClick={() => {
                    const instance = { id: d.modalId, mode: d.isEdit ? 'edit' : 'create', minimized:false, data: d.data };
                    setModals(prev => { const filtered = prev.filter(x => x.id !== d.modalId); const next = [...filtered, instance]; localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; });
                    setTimeout(() => setModals(prev => prev.map(x => x.id === d.modalId ? { ...x, minimized:false } : x)), 10);
                  }} style={{ padding:'8px 12px', borderRadius:8, border:'1px solid #e3e8ef', background:'#fff' }} title="Open saved draft">
                    <i className="fas fa-sticky-note" style={{ marginRight:8 }}></i> Mission & Vision Draft
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); try { draftManager.deleteDraft(d.modalId); } catch {}; setModals(prev => [...prev]); }} style={{ marginLeft:6, padding:'8px 10px', borderRadius:8, border:'1px solid #e3e8ef', background:'#fff' }} title="Delete draft">
                    <i className="fas fa-times" style={{ color:'#c00' }}></i>
                  </button>
                </div>
              ))}
            </div>
          );
        })()}

        {modals.map(m => (
          <MissionVisionFormModal
            key={m.id}
            isOpen={true}
            onClose={() => setModals(prev => { const next = prev.filter(x => x.id !== m.id); localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; })}
            mvData={m.data || null}
            isEdit={m.mode === 'edit'}
            minimized={m.minimized}
            modalId={m.id}
            onMinimize={() => setModals(prev => { const next = prev.map(x => x.id === m.id ? { ...x, minimized:true } : x); localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; })}
            onRestore={() => setModals(prev => { const next = prev.map(x => x.id === m.id ? { ...x, minimized:false } : x); localStorage.setItem('mv-modal-instances', JSON.stringify(next)); return next; })}
            onSave={async (payload) => { await updateMissionVision(payload); }}
          />
        ))}
    </AdminLayout>
  );
};

export default MissionVisionContent;
