import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { facturesReparationAPI, garagesAPI, missionsAPI } from '../api';
import CustomFileInput from '../components/CustomFileInput';
import {
  FileText, Download, Trash2, Plus, Search, Building2, Calendar,
  DollarSign, CheckCircle, Clock, X, Upload, AlertCircle, Eye,
  CheckSquare, XSquare, MessageSquare
} from 'lucide-react';
import { showSuccess, showError } from '../components/Notification';

// ─── Role helper ────────────────────────────────────────────────────────────
function getCurrentRole() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    // Handle both string role and array roles
    const role = user.role || (Array.isArray(user.roles) ? user.roles[0] : '') || '';
    return role.toString().toLowerCase().replace('role_', '');
  } catch {
    return '';
  }
}

// ─── Status Badge ────────────────────────────────────────────────────────────
function StatutBadge({ statut }) {
  const config = {
    EN_ATTENTE:           { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: <Clock size={12}/>,        label: 'En Attente' },
    APPROUVEE:            { color: '#22c55e', bg: 'rgba(34,197,94,0.12)',  icon: <CheckCircle size={12}/>,  label: 'Approuvée' },
    REJETEE:              { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  icon: <XSquare size={12}/>,      label: 'Rejetée' },
    PARTIELLEMENT_APPROUVEE: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', icon: <AlertCircle size={12}/>, label: 'Part. Approuvée' },
  };
  const s = config[statut] || config.EN_ATTENTE;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 600,
      color: s.color, background: s.bg, border: `1px solid ${s.color}33`
    }}>
      {s.icon} {s.label}
    </span>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function FacturesReparationPage() {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const role = getCurrentRole(); // 'admin' | 'expert' | 'gestionnaire'
  const isAdmin = role === 'admin';
  const isExpert = role === 'expert';
  const isGestionnaire = role === 'gestionnaire';

  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missions, setMissions] = useState([]);
  const [garages, setGarages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMission, setFilterMission] = useState('');
  const [filterStatut, setFilterStatut] = useState('');

  // Upload state (Expert)
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedMission, setSelectedMission] = useState('');
  const [uploadForm, setUploadForm] = useState({ file: null, garageId: '', montant: '', observations: '' });
  const [uploading, setUploading] = useState(false);

  // Approve state (Admin)
  const [approveModal, setApproveModal] = useState(null); // facture object
  const [approveForm, setApproveForm] = useState({ montantAccorde: '', observation: '' });
  const [approving, setApproving] = useState(false);

  // Reject state (Admin)
  const [rejectModal, setRejectModal] = useState(null); // facture object
  const [rejectMotif, setRejectMotif] = useState('');
  const [rejecting, setRejecting] = useState(false);

  // View observations
  const [viewModal, setViewModal] = useState(null);

  // Delete confirm
  const [confirmDelete, setConfirmDelete] = useState(null);

  const tf = (key, ar, fr) => {
    const val = t(key);
    if (val && val !== key) return val;
    return langIsAr ? ar : fr;
  };

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [facturesRes, missionsRes, garagesRes] = await Promise.all([
        facturesReparationAPI.getAll().catch(() => ({ data: [] })),
        missionsAPI.getAll().catch(() => ({ data: [] })),
        garagesAPI.getAll().catch(() => ({ data: [] }))
      ]);
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const missionsList = missionsRes.data?.content || (Array.isArray(missionsRes.data) ? missionsRes.data : []);
      const validMissions = missionsList.filter(m =>
        m.id && uuidRegex.test(m.id) &&
        ['ACCEPTEE', 'EN_COURS', 'CLOTUREE'].includes(m.statut)
      );
      const validFactures = Array.isArray(facturesRes.data)
        ? facturesRes.data.filter(f => f.id && uuidRegex.test(f.id) && f.missionId && uuidRegex.test(f.missionId))
        : [];
      setFactures(validFactures);
      setMissions(validMissions);
      setGarages(Array.isArray(garagesRes.data) ? garagesRes.data : []);
    } catch (err) {
      showError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  // ─── UPLOAD ────────────────────────────────────────────────────────────────
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file || !selectedMission) {
      showError('Veuillez sélectionner un fichier et une mission');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('file', uploadForm.file);
    if (uploadForm.garageId) formData.append('garageId', uploadForm.garageId);
    if (uploadForm.montant) formData.append('montant', uploadForm.montant);
    if (uploadForm.observations) formData.append('observations', uploadForm.observations);
    try {
      await facturesReparationAPI.create(selectedMission, formData);
      showSuccess('Facture uploadée avec succès');
      setUploadModalOpen(false);
      setUploadForm({ file: null, garageId: '', montant: '', observations: '' });
      setSelectedMission('');
      loadData();
    } catch (err) {
      showError(err.response?.data?.message || 'Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  // ─── DOWNLOAD ──────────────────────────────────────────────────────────────
  const handleDownload = async (facture) => {
    try {
      const response = await facturesReparationAPI.download(facture.missionId, facture.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `facture-${facture.id}.pdf`);
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccess('Téléchargement démarré');
    } catch {
      showError('Erreur lors du téléchargement');
    }
  };

  // ─── DELETE ────────────────────────────────────────────────────────────────
  const handleDelete = async (facture) => {
    try {
      await facturesReparationAPI.delete(facture.missionId, facture.id);
      showSuccess('Facture supprimée');
      setConfirmDelete(null);
      loadData();
    } catch {
      showError('Erreur lors de la suppression');
    }
  };

  // ─── APPROUVER (Admin only) ────────────────────────────────────────────────
  const handleApprouver = async (e) => {
    e.preventDefault();
    setApproving(true);
    try {
      await facturesReparationAPI.approuver(approveModal.missionId, approveModal.id, {
        montantAccorde: approveForm.montantAccorde || approveModal.montant,
        observation: approveForm.observation
      });
      showSuccess('Facture approuvée avec succès');
      setApproveModal(null);
      setApproveForm({ montantAccorde: '', observation: '' });
      loadData();
    } catch {
      showError('Erreur lors de l\'approbation');
    } finally {
      setApproving(false);
    }
  };

  // ─── REJETER (Admin only) ─────────────────────────────────────────────────
  const handleRejeter = async (e) => {
    e.preventDefault();
    setRejecting(true);
    try {
      await facturesReparationAPI.rejeter(rejectModal.missionId, rejectModal.id, { motif: rejectMotif });
      showSuccess('Facture rejetée');
      setRejectModal(null);
      setRejectMotif('');
      loadData();
    } catch {
      showError('Erreur lors du rejet');
    } finally {
      setRejecting(false);
    }
  };

  // ─── FILTER ────────────────────────────────────────────────────────────────
  const filtered = factures.filter(f => {
    const s = searchTerm.toLowerCase();
    const matchSearch = !s ||
      f.id?.toLowerCase().includes(s) ||
      f.mission?.numeroMission?.toLowerCase().includes(s) ||
      f.garage?.nom?.toLowerCase().includes(s);
    const matchMission = !filterMission || f.missionId === filterMission;
    const matchStatut = !filterStatut || f.statutApproval === filterStatut;
    return matchSearch && matchMission && matchStatut;
  });

  const pageDir = langIsAr ? 'rtl' : 'ltr';

  if (loading) return (
    <div className="page" style={{ direction: pageDir }}>
      <div style={{ padding: 80, textAlign: 'center' }}><span className="loading-spin dark" /></div>
    </div>
  );

  return (
    <div className="page" style={{ direction: pageDir }}>
      {/* ── Header ─────────────────────────────────── */}
      <div className="page-header">
        <div>
          <h1>{tf('factures.title', 'فواتير الإصلاح', 'Factures de Réparation')}</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>
            {isAdmin && 'Validation des factures soumises par les experts'}
            {isExpert && 'Soumission et suivi de vos factures de réparation'}
            {isGestionnaire && 'Consultation et suivi des factures de réparation'}
          </p>
        </div>
        {/* Only Expert can upload */}
        {(isExpert || isAdmin) && (
          <button className="btn btn-primary" onClick={() => setUploadModalOpen(true)}>
            <Plus size={16} /> Ajouter une facture
          </button>
        )}
      </div>

      {/* ── Role Info Banner ───────────────────────── */}
      {isGestionnaire && (
        <div style={{ margin: '16px 0', padding: '12px 16px', borderRadius: 10, background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#3b82f6', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Eye size={15} /> Mode lecture seule — Vous pouvez consulter et suivre l'état des factures
        </div>
      )}

      {/* ── Filters ────────────────────────────────── */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label"><Search size={13} style={{ marginRight: 6 }} /> Rechercher</label>
              <input type="text" className="form-control" placeholder="Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label"><FileText size={13} style={{ marginRight: 6 }} /> Mission</label>
              <select className="form-control" value={filterMission} onChange={e => setFilterMission(e.target.value)}>
                <option value="">Toutes les missions</option>
                {missions.map(m => <option key={m.id} value={m.id}>{m.numeroMission}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label"><CheckCircle size={13} style={{ marginRight: 6 }} /> Statut</label>
              <select className="form-control" value={filterStatut} onChange={e => setFilterStatut(e.target.value)}>
                <option value="">Tous les statuts</option>
                <option value="EN_ATTENTE">En Attente</option>
                <option value="APPROUVEE">Approuvée</option>
                <option value="REJETEE">Rejetée</option>
                <option value="PARTIELLEMENT_APPROUVEE">Part. Approuvée</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Table ──────────────────────────────────── */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="table-wrap">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FileText size={40} strokeWidth={1} /></div>
              <p>Aucune facture trouvée</p>
            </div>
          ) : (
            <table dir="ltr" style={{ textAlign: 'left' }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Mission</th>
                  <th>Garage</th>
                  <th>Montant</th>
                  {isAdmin && <th>Accordé</th>}
                  <th>Statut</th>
                  <th>Date réception</th>
                  <th>Fichier</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(facture => (
                  <tr key={facture.id}>
                    <td>
                      <code style={{ fontSize: 11, background: 'var(--bg)', padding: '2px 6px', borderRadius: 4 }}>
                        {facture.id?.substring(0, 8)}...
                      </code>
                    </td>
                    <td>
                      <strong>{facture.mission?.numeroMission || '—'}</strong>
                      {facture.mission?.referenceSinistre && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{facture.mission.referenceSinistre}</div>
                      )}
                    </td>
                    <td>
                      {facture.garage ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Building2 size={13} /> {facture.garage.nom}
                        </div>
                      ) : <span className="text-muted">—</span>}
                    </td>
                    <td>
                      <strong>{facture.montant ? `${parseFloat(facture.montant).toFixed(2)} DH` : '—'}</strong>
                    </td>
                    {isAdmin && (
                      <td>
                        {facture.montantAccorde
                          ? <span style={{ color: '#22c55e', fontWeight: 600 }}>{parseFloat(facture.montantAccorde).toFixed(2)} DH</span>
                          : <span className="text-muted">—</span>}
                      </td>
                    )}
                    <td><StatutBadge statut={facture.statutApproval || 'EN_ATTENTE'} /></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Calendar size={13} />
                        {facture.dateReception
                          ? new Date(facture.dateReception).toLocaleDateString(langIsAr ? 'ar' : 'fr-FR')
                          : '—'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <FileText size={13} />
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {facture.urlFichier?.split('/').pop() || 'fichier.pdf'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {/* Download — all roles */}
                        <button className="btn btn-sm btn-outline" onClick={() => handleDownload(facture)} title="Télécharger">
                          <Download size={13} />
                        </button>

                        {/* View observations */}
                        {(facture.observations || facture.observationApproval) && (
                          <button className="btn btn-sm btn-outline" onClick={() => setViewModal(facture)} title="Voir observations">
                            <MessageSquare size={13} />
                          </button>
                        )}

                        {/* Approve + Reject — Admin only, only if EN_ATTENTE */}
                        {isAdmin && (facture.statutApproval === 'EN_ATTENTE' || !facture.statutApproval) && (
                          <>
                            <button
                              className="btn btn-sm"
                              style={{ background: 'rgba(34,197,94,0.15)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.3)' }}
                              onClick={() => { setApproveModal(facture); setApproveForm({ montantAccorde: facture.montant || '', observation: '' }); }}
                              title="Approuver"
                            >
                              <CheckSquare size={13} />
                            </button>
                            <button
                              className="btn btn-sm"
                              style={{ background: 'rgba(239,68,68,0.12)', color: '#dc2626', border: '1px solid rgba(239,68,68,0.3)' }}
                              onClick={() => { setRejectModal(facture); setRejectMotif(''); }}
                              title="Rejeter"
                            >
                              <XSquare size={13} />
                            </button>
                          </>
                        )}

                        {/* Delete — Expert & Admin only */}
                        {(isExpert || isAdmin) && (
                          <button className="btn btn-sm btn-danger" onClick={() => setConfirmDelete(facture)} title="Supprimer">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          MODAL: Upload (Expert) 
          ════════════════════════════════════════════════════════ */}
      {uploadModalOpen && (
        <div className="modal-overlay" onClick={() => setUploadModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Upload size={18} /> Uploader une facture de réparation
              </span>
              <button className="btn btn-sm btn-outline" onClick={() => setUploadModalOpen(false)}><X size={15} /></button>
            </div>
            <form onSubmit={handleUpload}>
              <div style={{ display: 'grid', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label"><FileText size={13} style={{ marginRight: 6 }} /> Mission *</label>
                  <select className="form-control" value={selectedMission} onChange={e => setSelectedMission(e.target.value)} required>
                    <option value="">Choisir une mission...</option>
                    {missions.map(m => <option key={m.id} value={m.id}>{m.numeroMission} — {m.referenceSinistre}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label"><Upload size={13} style={{ marginRight: 6 }} /> Fichier facture *</label>
                  <CustomFileInput
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={e => setUploadForm(p => ({ ...p, file: e.target.files[0] }))}
                    placeholder="Sélectionner la facture du garage"
                    required
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label"><Building2 size={13} style={{ marginRight: 6 }} /> Garage</label>
                    <select className="form-control" value={uploadForm.garageId} onChange={e => setUploadForm(p => ({ ...p, garageId: e.target.value }))}>
                      <option value="">Sans garage</option>
                      {garages.map(g => <option key={g.id} value={g.id}>{g.nom}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label"><DollarSign size={13} style={{ marginRight: 6 }} /> Montant (DH)</label>
                    <input type="number" step="0.01" min="0" className="form-control" placeholder="0.00"
                      value={uploadForm.montant} onChange={e => setUploadForm(p => ({ ...p, montant: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label"><MessageSquare size={13} style={{ marginRight: 6 }} /> Observations</label>
                  <textarea className="form-control" rows={3}
                    placeholder="Observations sur la facture (optionnel)..."
                    value={uploadForm.observations}
                    onChange={e => setUploadForm(p => ({ ...p, observations: e.target.value }))}
                    style={{ resize: 'vertical' }}
                  />
                </div>
              </div>
              <div className="modal-footer" style={{ marginTop: 24 }}>
                <button type="button" className="btn btn-outline" onClick={() => setUploadModalOpen(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? <span className="loading-spin" style={{ width: 14, height: 14 }} /> : <><Upload size={14} /> Uploader</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          MODAL: Approuver (Admin) 
          ════════════════════════════════════════════════════════ */}
      {approveModal && (
        <div className="modal-overlay" onClick={() => setApproveModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#16a34a' }}>
                <CheckCircle size={18} /> Approuver la facture
              </span>
              <button className="btn btn-sm btn-outline" onClick={() => setApproveModal(null)}><X size={15} /></button>
            </div>
            <div style={{ padding: '4px 0 12px', fontSize: 13, color: 'var(--text-muted)' }}>
              Mission : <strong>{approveModal.mission?.numeroMission}</strong> — Montant demandé : <strong>{parseFloat(approveModal.montant || 0).toFixed(2)} DH</strong>
            </div>
            <form onSubmit={handleApprouver}>
              <div style={{ display: 'grid', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label"><DollarSign size={13} style={{ marginRight: 6 }} /> Montant accordé (DH) *</label>
                  <input type="number" step="0.01" min="0" className="form-control" required
                    value={approveForm.montantAccorde}
                    onChange={e => setApproveForm(p => ({ ...p, montantAccorde: e.target.value }))}
                    placeholder="Montant accordé par l'assurance"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label"><MessageSquare size={13} style={{ marginRight: 6 }} /> Observation</label>
                  <textarea className="form-control" rows={3}
                    value={approveForm.observation}
                    onChange={e => setApproveForm(p => ({ ...p, observation: e.target.value }))}
                    placeholder="Observation sur l'approbation (optionnel)..."
                    style={{ resize: 'vertical' }}
                  />
                </div>
              </div>
              <div className="modal-footer" style={{ marginTop: 20 }}>
                <button type="button" className="btn btn-outline" onClick={() => setApproveModal(null)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={approving}
                  style={{ background: '#16a34a', borderColor: '#16a34a' }}>
                  {approving ? <span className="loading-spin" style={{ width: 14, height: 14 }} /> : <><CheckCircle size={14} /> Approuver</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          MODAL: Rejeter (Admin) 
          ════════════════════════════════════════════════════════ */}
      {rejectModal && (
        <div className="modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#dc2626' }}>
                <XSquare size={18} /> Rejeter la facture
              </span>
              <button className="btn btn-sm btn-outline" onClick={() => setRejectModal(null)}><X size={15} /></button>
            </div>
            <div style={{ padding: '4px 0 12px', fontSize: 13, color: 'var(--text-muted)' }}>
              Mission : <strong>{rejectModal.mission?.numeroMission}</strong> — Montant demandé : <strong>{parseFloat(rejectModal.montant || 0).toFixed(2)} DH</strong>
            </div>
            <form onSubmit={handleRejeter}>
              <div className="form-group">
                <label className="form-label"><MessageSquare size={13} style={{ marginRight: 6 }} /> Motif du rejet *</label>
                <textarea className="form-control" rows={4} required
                  value={rejectMotif}
                  onChange={e => setRejectMotif(e.target.value)}
                  placeholder="Expliquez la raison du rejet..."
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="modal-footer" style={{ marginTop: 20 }}>
                <button type="button" className="btn btn-outline" onClick={() => setRejectModal(null)}>Annuler</button>
                <button type="submit" className="btn btn-danger" disabled={rejecting}>
                  {rejecting ? <span className="loading-spin" style={{ width: 14, height: 14 }} /> : <><XSquare size={14} /> Rejeter</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          MODAL: View observations 
          ════════════════════════════════════════════════════════ */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><MessageSquare size={16} /> Observations</span>
              <button className="btn btn-sm btn-outline" onClick={() => setViewModal(null)}><X size={15} /></button>
            </div>
            {viewModal.observations && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Observations Expert</div>
                <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--bg)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.6 }}>
                  {viewModal.observations}
                </div>
              </div>
            )}
            {viewModal.observationApproval && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {viewModal.statutApproval === 'REJETEE' ? 'Motif de rejet' : 'Observation Admin'}
                </div>
                <div style={{ padding: '10px 14px', borderRadius: 8, background: viewModal.statutApproval === 'REJETEE' ? 'rgba(239,68,68,0.06)' : 'rgba(34,197,94,0.06)', border: `1px solid ${viewModal.statutApproval === 'REJETEE' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`, fontSize: 13, lineHeight: 1.6 }}>
                  {viewModal.observationApproval}
                </div>
              </div>
            )}
            <div className="modal-footer" style={{ marginTop: 20 }}>
              <button className="btn btn-outline" onClick={() => setViewModal(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          MODAL: Delete Confirm
          ════════════════════════════════════════════════════════ */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div style={{ padding: '32px 28px 24px', textAlign: 'center' }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
                <Trash2 size={26} style={{ color: '#ef4444' }} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>Supprimer la facture ?</h3>
              <p style={{ margin: '0 0 24px', color: 'var(--text-muted)', fontSize: 14 }}>
                Facture <strong style={{ color: 'var(--primary)' }}>#{confirmDelete.id?.substring(0, 8)}</strong> — mission {confirmDelete.mission?.numeroMission}
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-outline" onClick={() => setConfirmDelete(null)} style={{ minWidth: 100 }}>Annuler</button>
                <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)} style={{ minWidth: 100 }}>
                  <Trash2 size={13} /> Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
