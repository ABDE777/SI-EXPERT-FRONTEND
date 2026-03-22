import { useState, useEffect } from 'react';
import { notesAPI, fraisAPI, missionsAPI } from '../api';
import { useTranslation } from 'react-i18next';
import { FileText, Plus, Receipt, Lightbulb, AlertCircle, DollarSign, Trash2, Edit, Download, Printer, CheckCircle } from 'lucide-react';

export default function NotesPage() {
  const { t } = useTranslation();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missionId, setMissionId] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [eligibleMissions, setEligibleMissions] = useState([]);
  const [notesStats, setNotesStats] = useState({ total: 0, emises: 0, reglees: 0, impayees: 0 });

  // État pour les frais
  const [selectedNote, setSelectedNote] = useState(null);
  const [frais, setFrais] = useState([]);
  const [showFraisModal, setShowFraisModal] = useState(false);
  const [fraisForm, setFraisForm] = useState({ libelle: '', montant: '', type: 'HONORAIRE' });
  const [fraisLoading, setFraisLoading] = useState(false);
  const [confirmDeleteNote, setConfirmDeleteNote] = useState(null);

  const load = () => {
    setLoading(true);
    notesAPI.getMesNotes().then(r => {
      const loadedNotes = r.data;
      setNotes(loadedNotes);
      setNotesStats({
        total: loadedNotes.length,
        emises: loadedNotes.filter((note) => note.statut === 'EMISE').length,
        reglees: loadedNotes.filter((note) => note.statut === 'REGLEE').length,
        impayees: loadedNotes.filter((note) => note.statut === 'IMPAYEE').length,
      });
      missionsAPI.getMissions('CLOTUREE').then(mr => {
        const allMissions = mr.data.content || mr.data || [];
        const usedMissionIds = new Set(loadedNotes.map(n => n.missionId?.toString()));
        setEligibleMissions(allMissions.filter(m => !usedMissionIds.has(m.id?.toString())));
      }).catch(console.error);
    }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const createNote = async (e) => {
    e.preventDefault();
    if (!missionId) { setError(t('notes.error_no_mission') || 'Veuillez sélectionner une mission'); return; }
    setCreating(true); setError('');
    try {
      const r = await notesAPI.create(missionId, { montant: 0 });
      setNotes(prev => [r.data, ...prev]);
      setMissionId('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally { setCreating(false); }
  };

  const deleteNote = async (note) => {
    try {
      await notesAPI.deleteById(note.id);
      setNotes(prev => prev.filter(n => n.id !== note.id));
      setConfirmDeleteNote(null);
    } catch (err) {
      console.error('Delete error:', err);
      setConfirmDeleteNote(null);
      setError('Erreur lors de la suppression : ' + (err.response?.data?.message || err.message));
    }
  };

  const openFraisModal = async (note) => {
    setSelectedNote(note);
    setFraisLoading(true);
    try {
      const r = await fraisAPI.getFrais(note.id);
      setFrais(r.data);
      setShowFraisModal(true);
    } catch (err) {
      console.error(err);
      setFrais([]);
      setShowFraisModal(true);
    } finally {
      setFraisLoading(false);
    }
  };

  const addFrais = async (e) => {
    e.preventDefault();
    if (!selectedNote || !fraisForm.libelle || !fraisForm.montant) return;
    setFraisLoading(true);
    try {
      const r = await fraisAPI.create(selectedNote.id, {
        ...fraisForm,
        montant: parseFloat(fraisForm.montant),
      });
      setFrais(prev => [...prev, r.data]);
      load();
      setFraisForm({ libelle: '', montant: '', type: 'HONORAIRE' });
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur ajout frais');
    } finally {
      setFraisLoading(false);
    }
  };

  const deleteFraisItem = async (fraisId) => {
    if (!window.confirm('Supprimer ce frais?')) return;
    try {
      await fraisAPI.delete(selectedNote.id, fraisId);
      setFrais(prev => prev.filter(f => f.id !== fraisId));
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur suppression');
    }
  };

  const generatePDF = async (note) => {
    try {
      const fraisResponse = await fraisAPI.getFrais(note.id);
      const fraisList = fraisResponse.data || [];
      const printWindow = window.open('', '_blank');
      const date = new Date().toLocaleDateString('fr-FR');
      const htmlContent = `<!DOCTYPE html><html><head><title>Note d'Honoraire - ${note.reference}</title>
        <style>body{font-family:Arial,sans-serif;padding:40px}.header{text-align:center;margin-bottom:40px;border-bottom:2px solid #333;padding-bottom:20px}.title{font-size:24px;font-weight:bold;color:#1a73e8;margin-bottom:10px}table{width:100%;border-collapse:collapse;margin-top:20px}th{background:#1a73e8;color:#fff;padding:12px;text-align:left}td{padding:10px;border-bottom:1px solid #ddd}.total-row{font-weight:bold;background:#f5f5f5}.footer{margin-top:40px;text-align:center;font-size:12px;color:#999;border-top:1px solid #ddd;padding-top:20px}</style>
        </head><body>
        <div class="header"><div class="title">NOTE D'HONORAIRE</div><div>SI EXPERT - Système d'Expertise Automobile</div></div>
        <p><strong>Référence:</strong> ${note.reference}</p>
        <p><strong>Mission:</strong> ${note.referencesMission || note.missionId}</p>
        <p><strong>Date d'émission:</strong> ${note.dateEmission ? new Date(note.dateEmission).toLocaleDateString('fr-FR') : '—'}</p>
        <table><thead><tr><th>Libellé</th><th>Type</th><th>Montant (DH)</th></tr></thead>
        <tbody>${fraisList.map(f => `<tr><td>${f.libelle}</td><td>${f.type}</td><td>${parseFloat(f.montant).toFixed(2)}</td></tr>`).join('')}</tbody>
        <tfoot><tr class="total-row"><td colspan="2" style="text-align:right">TOTAL:</td><td>${fraisList.reduce((s,f)=>s+parseFloat(f.montant||0),0).toFixed(2)} DH</td></tr></tfoot>
        </table>
        <div class="footer"><p>Document généré le ${date}</p></div>
        <script>window.onload=function(){window.print()}<\/script></body></html>`;
      printWindow.document.write(htmlContent);
      printWindow.document.close();
    } catch (err) {
      console.error('Error generating PDF:', err);
    }
  };

  const STATUT_BADGE = { EMISE: 'badge-blue', REGLEE: 'badge-green', IMPAYEE: 'badge-red', NON_REGLEE: 'badge-orange' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{t('notes.title')}</h1>
          <p>{t('notes.subtitle')}</p>
        </div>
      </div>

      {notesStats.total > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
          <div className="stat-card" style={{ background: 'var(--bg)' }}>
            <div className="stat-icon"><Receipt size={22} strokeWidth={1.5} color="var(--text-muted)" /></div>
            <div className="stat-value" style={{ color: 'var(--text)', fontSize: 24 }}>{notesStats.emises}</div>
            <div className="stat-label" style={{ color: 'var(--text-muted)' }}>{t('notes.emises') || 'Émises'}</div>
          </div>
          <div className="stat-card" style={{ background: 'var(--bg)' }}>
            <div className="stat-icon"><CheckCircle size={22} strokeWidth={1.5} color="var(--success)" /></div>
            <div className="stat-value" style={{ color: 'var(--text)', fontSize: 24 }}>{notesStats.reglees}</div>
            <div className="stat-label" style={{ color: 'var(--text-muted)' }}>{t('notes.reglees') || 'Réglées'}</div>
          </div>
          <div className="stat-card" style={{ background: 'var(--bg)' }}>
            <div className="stat-icon"><AlertCircle size={22} strokeWidth={1.5} color="var(--danger)" /></div>
            <div className="stat-value" style={{ color: 'var(--text)', fontSize: 24 }}>{notesStats.impayees}</div>
            <div className="stat-label" style={{ color: 'var(--text-muted)' }}>{t('notes.impayees') || 'Impayées'}</div>
          </div>
          <div className="stat-card" style={{ background: 'var(--brand)' }}>
            <div className="stat-icon"><FileText size={22} strokeWidth={1.5} color="white" /></div>
            <div className="stat-value" style={{ color: 'white', fontSize: 24 }}>{notesStats.total}</div>
            <div className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>TOTAL</div>
          </div>
        </div>
      )}

      <div className="card mb-6">
        <div className="card-header">
          <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={16} /> {t('notes.create_title')}
          </span>
        </div>
        <div className="card-body">
          <form onSubmit={createNote} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div className="form-group" style={{ margin: 0, flex: 1 }}>
              <label className="form-label">{t('notes.mission_id_label')}</label>
              <select className="form-control" value={missionId} onChange={e => setMissionId(e.target.value)} required>
                <option value="">-- {t('notes.select_mission')} --</option>
                {eligibleMissions.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.numeroMission} - {m.nomAssure} ({m.referenceSinistre})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? <span className="loading-spin" style={{ width: 16, height: 16 }} /> : <><Receipt size={15} /> {t('notes.create_btn')}</>}
            </button>
          </form>
          {error && (
            <div className="error-msg" style={{ marginTop: 12 }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}
          <p style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
            <Lightbulb size={13} /> {t('notes.rule_hint')}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={16} /> {t('notes.my_notes')}
          </span>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center' }}><span className="loading-spin dark" /></div>
          ) : notes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FileText size={40} strokeWidth={1} /></div>
              <p>{t('notes.no_notes')}</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>{t('notes.ref')}</th>
                  <th>{t('notes.mission')}</th>
                  <th>{t('notes.frais')}</th>
                  <th>{t('notes.montant')}</th>
                  <th>{t('notes.date_emission')}</th>
                  <th>{t('notes.date_reglement')}</th>
                  <th>{t('notes.statut')}</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {notes.map(n => (
                  <tr key={n.id}>
                    <td><strong>{n.reference || '—'}</strong></td>
                    <td>{n.referencesMission || `Mission #${n.missionId?.substring(0, 8)}`}</td>
                    <td><span className="badge badge-purple">{n.frais?.length || 0} frais</span></td>
                    <td><strong>{n.montant ? `${parseFloat(n.montant).toFixed(2)} DH` : '—'}</strong></td>
                    <td>{n.dateEmission ? new Date(n.dateEmission).toLocaleDateString('fr-FR') : '—'}</td>
                    <td>{n.dateReglement ? new Date(n.dateReglement).toLocaleDateString() : <span className="text-muted">{t('notes.non_reglee')}</span>}</td>
                    <td>
                      <span className={`badge ${STATUT_BADGE[n.statut] || 'badge-gray'}`}>
                        {t(`statuts.${n.statut}`) || n.statut}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <button className="btn btn-sm btn-outline" onClick={() => openFraisModal(n)} title={t('notes.gerer_frais')}>
                        <DollarSign size={14} /> {t('notes.gerer_frais') || 'Gérer'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => setConfirmDeleteNote(n)} title="Supprimer">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Frais Modal */}
      {showFraisModal && selectedNote && (
        <div className="modal-overlay" onClick={() => setShowFraisModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
              <span><DollarSign size={18} /> Frais - {selectedNote.reference}</span>
              <button className="btn btn-sm btn-outline" onClick={() => setShowFraisModal(false)}>✕</button>
            </div>
            <form onSubmit={addFrais} style={{ marginBottom: 20, padding: '16px', background: 'var(--bg)', borderRadius: 8 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 12, alignItems: 'end' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Libellé</label>
                  <input type="text" className="form-control" value={fraisForm.libelle} onChange={e => setFraisForm(p => ({ ...p, libelle: e.target.value }))} placeholder="Ex: Expertise technique" required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Montant (DH)</label>
                  <input type="number" step="0.01" min="0" className="form-control" value={fraisForm.montant} onChange={e => setFraisForm(p => ({ ...p, montant: e.target.value }))} placeholder="0.00" required />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Type</label>
                  <select className="form-control" value={fraisForm.type} onChange={e => setFraisForm(p => ({ ...p, type: e.target.value }))}>
                    <option value="HONORAIRE">Honoraire</option>
                    <option value="DEPLACEMENT">Déplacement</option>
                    <option value="EXPERTISE">Expertise</option>
                    <option value="FRAIS_DOSSIER">Frais de dossier</option>
                    <option value="AUTRE">Autre</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={fraisLoading} style={{ whiteSpace: 'nowrap' }}>
                  {fraisLoading ? <span className="loading-spin" style={{ width: 16, height: 16 }} /> : <><Plus size={14} /> Ajouter</>}
                </button>
              </div>
            </form>
            {fraisLoading && !fraisForm.libelle ? (
              <div style={{ padding: 40, textAlign: 'center' }}><span className="loading-spin dark" /></div>
            ) : frais.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><DollarSign size={40} strokeWidth={1} /></div>
                <p>Aucun frais pour cette note</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Libellé</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {frais.map(f => (
                    <tr key={f.id}>
                      <td>{f.libelle}</td>
                      <td><span className="badge badge-gray">{f.type}</span></td>
                      <td><strong>{parseFloat(f.montant).toFixed(2)} DH</strong></td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteFraisItem(f.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'right' }}><strong>Total:</strong></td>
                    <td colSpan={2}><strong style={{ fontSize: 16 }}>{frais.reduce((sum, f) => sum + parseFloat(f.montant || 0), 0).toFixed(2)} DH</strong></td>
                  </tr>
                </tfoot>
              </table>
            )}
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowFraisModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Delete Confirmation Modal */}
      {confirmDeleteNote && (
        <div className="modal-overlay" onClick={() => setConfirmDeleteNote(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div style={{ padding: '32px 28px 24px', textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Trash2 size={28} style={{ color: '#ef4444' }} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>
                Supprimer la note honoraire ?
              </h3>
              <p style={{ margin: '0 0 8px', color: 'var(--color-muted, #6b7280)', fontSize: 14 }}>
                Cette action est irréversible. La note
              </p>
              <p style={{ margin: '0 0 24px' }}>
                <strong style={{ color: 'var(--color-primary, #4f46e5)' }}>
                  {confirmDeleteNote.reference || `#${confirmDeleteNote.id?.substring(0, 8)}`}
                </strong>
                {' '}—{' '}
                <span style={{ color: 'var(--color-muted, #6b7280)', fontSize: 13 }}>
                  {confirmDeleteNote.referencesMission}
                </span>
              </p>
              <p style={{ margin: '0 0 24px', color: 'var(--color-muted, #6b7280)', fontSize: 13 }}>
                sera définitivement désactivée.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-outline" onClick={() => setConfirmDeleteNote(null)} style={{ minWidth: 110 }}>
                  Annuler
                </button>
                <button className="btn btn-danger" onClick={() => deleteNote(confirmDeleteNote)} style={{ minWidth: 110 }}>
                  <Trash2 size={14} style={{ marginRight: 6 }} />
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
