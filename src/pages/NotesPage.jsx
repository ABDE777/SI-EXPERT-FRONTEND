import { useState, useEffect } from 'react';
import { notesAPI, fraisAPI } from '../api';
import { useTranslation } from 'react-i18next';
import { FileText, Plus, Receipt, Lightbulb, AlertCircle, DollarSign, Trash2, Edit, Download, Printer } from 'lucide-react';

export default function NotesPage() {
  const { t } = useTranslation();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missionId, setMissionId] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  // État pour les frais
  const [selectedNote, setSelectedNote] = useState(null);
  const [frais, setFrais] = useState([]);
  const [showFraisModal, setShowFraisModal] = useState(false);
  const [fraisForm, setFraisForm] = useState({ libelle: '', montant: '', typeFrais: 'HONORAIRE' });
  const [fraisLoading, setFraisLoading] = useState(false);

  const load = () => {
    setLoading(true);
    notesAPI.getMesNotes().then(r => setNotes(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const createNote = async (e) => {
    e.preventDefault();
    if (!missionId) { setError('Veuillez saisir un ID de mission'); return; }
    setCreating(true); setError('');
    try {
      // missionId est un UUID (string)
      const r = await notesAPI.create(missionId, { montant: 0 });
      setNotes(prev => [r.data, ...prev]);
      setMissionId('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally { setCreating(false); }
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
      // Recharger les notes pour avoir le montant à jour
      load();
      setFraisForm({ libelle: '', montant: '', typeFrais: 'HONORAIRE' });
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
      // Recharger la note pour avoir le montant à jour
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur suppression');
    }
  };

  const generatePDF = async (note) => {
    try {
      // Fetch detailed frais for the note
      const fraisResponse = await fraisAPI.getFrais(note.id);
      const fraisList = fraisResponse.data || [];

      // Create print window
      const printWindow = window.open('', '_blank');
      const date = new Date().toLocaleDateString('fr-FR');

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Note d'Honoraire - ${note.reference}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .title { font-size: 24px; font-weight: bold; color: #1a73e8; margin-bottom: 10px; }
            .subtitle { font-size: 14px; color: #666; }
            .info-section { margin-bottom: 30px; }
            .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
            .info-label { font-weight: bold; color: #333; }
            .info-value { color: #666; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #1a73e8; color: white; padding: 12px; text-align: left; font-weight: 600; }
            td { padding: 10px; border-bottom: 1px solid #ddd; }
            .total-row { font-weight: bold; background: #f5f5f5; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #ddd; padding-top: 20px; }
            .statut-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
            .statut-emise { background: #dbeafe; color: #1a73e8; }
            .statut-reglee { background: #d1fae5; color: #059669; }
            .statut-impayee { background: #fee2e2; color: #dc2626; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">NOTE D'HONORAIRE</div>
            <div class="subtitle">SI EXPERT - Système d'Expertise Automobile</div>
          </div>
          
          <div class="info-section">
            <div class="info-row">
              <span class="info-label">Référence:</span>
              <span class="info-value">${note.reference}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Mission:</span>
              <span class="info-value">${note.referencesMission || `Mission #${note.missionId}`}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date d'émission:</span>
              <span class="info-value">${new Date(note.dateEmission).toLocaleDateString('fr-FR')}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Statut:</span>
              <span class="info-value">
                <span class="statut-badge statut-${note.statut.toLowerCase()}">${note.statut}</span>
              </span>
            </div>
            ${note.dateReglement ? `
            <div class="info-row">
              <span class="info-label">Date de règlement:</span>
              <span class="info-value">${new Date(note.dateReglement).toLocaleDateString('fr-FR')}</span>
            </div>
            ` : ''}
          </div>
          
          <h3 style="margin-top: 30px; color: #333;">Détail des Frais</h3>
          <table>
            <thead>
              <tr>
                <th>Libellé</th>
                <th>Type</th>
                <th style="text-align: right;">Montant (DH)</th>
              </tr>
            </thead>
            <tbody>
              ${fraisList.map(f => `
                <tr>
                  <td>${f.libelle}</td>
                  <td>${f.typeFrais}</td>
                  <td style="text-align: right;">${parseFloat(f.montant).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr class="total-row">
                <td colspan="2" style="text-align: right;">TOTAL:</td>
                <td style="text-align: right; font-size: 18px;">${(fraisList.reduce((sum, f) => sum + parseFloat(f.montant || 0), 0)).toFixed(2)} DH</td>
              </tr>
            </tfoot>
          </table>
          
          <div class="footer">
            <p>Document généré automatiquement le ${date}</p>
            <p>SI EXPERT - Tous droits réservés</p>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Erreur lors de la génération du PDF');
    }
  };

  const STATUT_BADGE = { EMISE: 'badge-blue', REGLEE: 'badge-green', IMPAYEE: 'badge-red' };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{t('notes.title')}</h1>
          <p>{t('notes.subtitle')}</p>
        </div>
      </div>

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
              <input
                type="number"
                className="form-control"
                placeholder="Ex: 42"
                value={missionId}
                onChange={e => setMissionId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating
                ? <span className="loading-spin" style={{ width: 16, height: 16 }} />
                : <><Receipt size={15} /> {t('notes.create_btn')}</>}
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
                    <td><strong>{n.reference}</strong></td>
                    <td>{n.referencesMission || `Mission #${n.missionId}`}</td>
                    <td><span className="badge badge-purple">{n.frais?.length || 0} frais</span></td>
                    <td><strong>{n.montant ? `${parseFloat(n.montant).toFixed(2)} DH` : '—'}</strong></td>
                    <td>{n.dateEmission ? new Date(n.dateEmission).toLocaleDateString('fr-FR') : '—'}</td>
                    <td>{n.dateReglement ? new Date(n.dateReglement).toLocaleDateString() : <span className="text-muted">{t('notes.non_reglee')}</span>}</td>
                    <td>
                      <span className={`badge ${STATUT_BADGE[n.statut] || 'badge-gray'}`}>
                        {t(`statuts.${n.statut}`) || n.statut}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => openFraisModal(n)}>
                        <DollarSign size={14} /> {t('notes.gerer_frais') || 'Gérer'}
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

            {/* Add Frais Form */}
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
                  <select className="form-control" value={fraisForm.typeFrais} onChange={e => setFraisForm(p => ({ ...p, typeFrais: e.target.value }))}>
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

            {/* Frais List */}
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
                      <td><span className="badge badge-gray">{f.typeFrais}</span></td>
                      <td><strong>{parseFloat(f.montant).toFixed(2)} DH</strong></td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteFraisItem(f.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tfoot>
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'right' }}><strong>Total:</strong></td>
                      <td colSpan={2}><strong style={{ fontSize: 16 }}>{frais.reduce((sum, f) => sum + parseFloat(f.montant || 0), 0).toFixed(2)} DH</strong></td>
                    </tr>
                  </tfoot>
                </tbody>
              </table>
            )}

            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowFraisModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
