import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { facturesReparationAPI, garagesAPI, missionsAPI } from '../api';
import CustomFileInput from '../components/CustomFileInput';
import {
  FileText,
  Download,
  Trash2,
  Plus,
  Search,
  Building2,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  Upload
} from 'lucide-react';
import { showSuccess, showError } from '../components/Notification';

export default function FacturesReparationPage() {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const navigate = useNavigate();
  
  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedMission, setSelectedMission] = useState('');
  const [missions, setMissions] = useState([]);
  const [garages, setGarages] = useState([]);
  const [uploadForm, setUploadForm] = useState({
    file: null,
    garageId: '',
    montant: ''
  });
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMission, setFilterMission] = useState('');
  const [confirmDeleteFacture, setConfirmDeleteFacture] = useState(null);

  const tf = (key, ar, fr) => {
    const val = t(key);
    if (val && val !== key) return val;
    return langIsAr ? ar : fr;
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [facturesRes, missionsRes, garagesRes] = await Promise.all([
        facturesReparationAPI.getAll().catch(() => ({ data: [] })),
        missionsAPI.getAll().catch(() => ({ data: [] })),
        garagesAPI.getAll().catch(() => ({ data: [] }))
      ]);
      
      // Validate UUID format
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      
      // Mission data might be paginated (missionsRes.data.content) or a direct list
      const missionsList = missionsRes.data.content || (Array.isArray(missionsRes.data) ? missionsRes.data : []);
      
      const validMissions = missionsList.filter(mission => 
        mission.id && uuidRegex.test(mission.id) &&
        ['ACCEPTEE', 'EN_COURS', 'CLOTUREE'].includes(mission.statut)
      );
      
      const validFactures = Array.isArray(facturesRes.data) 
        ? facturesRes.data.filter(facture => 
            facture.id && uuidRegex.test(facture.id) && 
            facture.missionId && uuidRegex.test(facture.missionId)
          )
        : [];
      
      setFactures(validFactures);
      setMissions(validMissions);
      setGarages(Array.isArray(garagesRes.data) ? garagesRes.data : []);
    } catch (error) {
      console.error('Error loading data:', error);
      showError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file || !selectedMission) {
      showError('Veuillez sélectionner un fichier et une mission');
      return;
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(selectedMission)) {
      showError('ID de mission invalide');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', uploadForm.file);
    if (uploadForm.garageId) {
      formData.append('garageId', uploadForm.garageId);
    }
    if (uploadForm.montant) {
      formData.append('montant', uploadForm.montant);
    }

    try {
      await facturesReparationAPI.create(selectedMission, formData);
      showSuccess('Facture uploadée avec succès');
      setUploadModalOpen(false);
      setUploadForm({ file: null, garageId: '', montant: '' });
      setSelectedMission('');
      loadData();
    } catch (error) {
      showError(error.response?.data?.message || 'Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (facture) => {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(facture.missionId) || !uuidRegex.test(facture.id)) {
      showError('IDs invalides pour le téléchargement');
      return;
    }

    try {
      const response = await facturesReparationAPI.download(facture.missionId, facture.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `facture-${facture.id}.pdf`);
      link.style.display = 'none';
      link.style.transition = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showSuccess('Téléchargement démarré');
    } catch (error) {
      showError('Erreur lors du téléchargement');
    }
  };

  const handleDelete = async (facture) => {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(facture.missionId) || !uuidRegex.test(facture.id)) {
      showError('IDs invalides pour la suppression');
      return;
    }
    
    try {
      await facturesReparationAPI.delete(facture.missionId, facture.id);
      showSuccess('Facture supprimée avec succès');
      setConfirmDeleteFacture(null);
      loadData();
    } catch (error) {
      showError('Erreur lors de la suppression');
    }
  };

  const filteredFactures = factures.filter(facture => {
    const matchesSearch = !searchTerm || 
      facture.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      facture.mission?.numeroMission?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      facture.garage?.nom?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMission = !filterMission || facture.missionId === filterMission;
    
    return matchesSearch && matchesMission;
  });

  const pageDir = langIsAr ? 'rtl' : 'ltr';
  const tableDir = 'ltr';
  const tableAlign = langIsAr ? 'right' : 'left';

  if (loading) {
    return (
      <div className="page" style={{ direction: pageDir }}>
        <div style={{ padding: 80, textAlign: 'center' }}>
          <span className="loading-spin dark" />
        </div>
      </div>
    );
  }

  return (
    <div className="page" style={{ direction: pageDir }}>
      <div className="page-header">
        <div>
          <h1>{tf('factures.title', 'فواتير الإصلاح', 'Factures de Réparation')}</h1>
          <p>{tf('factures.subtitle', 'إدارة فواتير إصلاح المركبات', 'Gestion des factures de réparation')}</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => setUploadModalOpen(true)}
        >
          <Plus size={16} />
          {tf('factures.add_btn', 'إضافة فاتورة', 'Ajouter une facture')}
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">
                <Search size={14} style={{ marginRight: 8 }} />
                {tf('common.search', 'بحث', 'Rechercher')}
              </label>
              <input
                type="text"
                className="form-control"
                placeholder={tf('factures.search_placeholder', 'البحث عن فاتورة...', 'Rechercher une facture...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">
                <FileText size={14} style={{ marginRight: 8 }} />
                {tf('factures.filter_mission', 'فلترة بالمهمة', 'Filtrer par mission')}
              </label>
              <select
                className="form-control"
                value={filterMission}
                onChange={(e) => setFilterMission(e.target.value)}
              >
                <option value="">
                  {tf('factures.all_missions', 'جميع المهام', 'Toutes les missions')}
                </option>
                {missions.map(mission => (
                  <option key={mission.id} value={mission.id}>
                    {mission.numeroMission} - {mission.referenceSinistre}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Factures Table */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="table-wrap">
          {filteredFactures.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={40} strokeWidth={1} />
              </div>
              <p>{tf('factures.no_factures', 'لا توجد فواتير', 'Aucune facture')}</p>
            </div>
          ) : (
            <table dir={tableDir} style={{ textAlign: tableAlign }}>
              <thead>
                <tr>
                  <th>{tf('factures.id', 'المعرف', 'ID')}</th>
                  <th>{tf('factures.mission', 'المهمة', 'Mission')}</th>
                  <th>{tf('factures.garage', 'الورشة', 'Garage')}</th>
                  <th>{tf('factures.montant', 'المبلغ', 'Montant')}</th>
                  <th>{tf('factures.date_reception', 'تاريخ الاستلام', 'Date réception')}</th>
                  <th>{tf('factures.file', 'الملف', 'Fichier')}</th>
                  <th>{tf('common.actions', 'إجراءات', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredFactures.map(facture => (
                  <tr key={facture.id}>
                    <td>
                      <code style={{ fontSize: 12, background: 'var(--bg)', padding: '2px 6px', borderRadius: 4 }}>
                        {facture.id?.substring(0, 8)}...
                      </code>
                    </td>
                    <td>
                      <div>
                        <strong>{facture.mission?.numeroMission || '—'}</strong>
                        {facture.mission?.referenceSinistre && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {facture.mission.referenceSinistre}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {facture.garage ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Building2 size={14} />
                          <span>{facture.garage.nom}</span>
                        </div>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <DollarSign size={14} />
                        <strong>
                          {facture.montant ? `${parseFloat(facture.montant).toFixed(2)} DH` : '—'}
                        </strong>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Calendar size={14} />
                        <span>
                          {facture.dateReception 
                            ? new Date(facture.dateReception).toLocaleDateString(langIsAr ? 'ar' : 'fr-FR')
                            : '—'
                          }
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <FileText size={14} />
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {facture.urlFichier?.split('/').pop() || 'fichier.pdf'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleDownload(facture)}
                          title={tf('common.download', 'تحميل', 'Télécharger')}
                        >
                          <Download size={14} />
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => setConfirmDeleteFacture(facture)}
                          title={tf('common.delete', 'حذف', 'Supprimer')}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {uploadModalOpen && (
        <div className="modal-overlay" onClick={() => setUploadModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
              <span>
                <Upload size={18} />
                {tf('factures.upload_title', 'رفع فاتورة إصلاح', 'Uploader une facture de réparation')}
              </span>
              <button className="btn btn-sm btn-outline" onClick={() => setUploadModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUpload}>
              <div style={{ display: 'grid', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">
                    <FileText size={14} style={{ marginRight: 8 }} />
                    {tf('factures.select_mission', 'اختر المهمة', 'Sélectionner une mission')} *
                  </label>
                  <select
                    className="form-control"
                    value={selectedMission}
                    onChange={(e) => setSelectedMission(e.target.value)}
                    required
                  >
                    <option value="">
                      {tf('factures.choose_mission', 'اختر مهمة...', 'Choisir une mission...')}
                    </option>
                    {missions.map(mission => (
                      <option key={mission.id} value={mission.id}>
                        {mission.numeroMission} - {mission.referenceSinistre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Upload size={14} style={{ marginRight: 8 }} />
                    {tf('factures.select_file', 'اختر الملف', 'Sélectionner un fichier')} *
                  </label>
                  <CustomFileInput
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setUploadForm(prev => ({ ...prev, file: e.target.files[0] }))}
                    placeholder={tf('factures.select_file', 'اختر الملف', 'Sélectionner un fichier')}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Building2 size={14} style={{ marginRight: 8 }} />
                    {tf('factures.select_garage', 'اختر الورشة', 'Sélectionner un garage')}
                  </label>
                  <select
                    className="form-control"
                    value={uploadForm.garageId}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, garageId: e.target.value }))}
                  >
                    <option value="">
                      {tf('factures.no_garage', 'بدون ورشة', 'Sans garage')}
                    </option>
                    {garages.map(garage => (
                      <option key={garage.id} value={garage.id}>
                        {garage.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <DollarSign size={14} style={{ marginRight: 8 }} />
                    {tf('factures.montant', 'المبلغ', 'Montant')}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    placeholder="0.00"
                    value={uploadForm.montant}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, montant: e.target.value }))}
                  />
                </div>
              </div>

              <div className="modal-footer" style={{ marginTop: 24 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setUploadModalOpen(false)}
                >
                  {tf('common.cancel', 'إلغاء', 'Annuler')}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={uploading}
                >
                  {uploading ? (
                    <span className="loading-spin" style={{ width: 16, height: 16 }} />
                  ) : (
                    <>
                      <Upload size={14} />
                      {tf('factures.upload_btn', 'رفع الفاتورة', 'Uploader la facture')}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Professional Delete Confirmation Modal */}
      {confirmDeleteFacture && (
        <div className="modal-overlay" onClick={() => setConfirmDeleteFacture(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div style={{ padding: '32px 28px 24px', textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239,68,68,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Trash2 size={28} style={{ color: '#ef4444' }} />
              </div>
              
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>
                {tf('factures.delete_confirm_title', 'حذف الفاتورة؟', 'Supprimer la facture ?')}
              </h3>
              <p style={{ margin: '0 0 8px', color: 'var(--color-muted, #6b7280)', fontSize: 14 }}>
                {tf('factures.delete_desc', 'هذا الإجراء لا يمكن التراجع عنه. الفاتورة', 'Cette action est irréversible. La facture')}
              </p>
              <p style={{ margin: '0 0 24px' }}>
                <strong style={{ color: 'var(--color-primary, #4f46e5)' }}>
                  #{confirmDeleteFacture.id?.substring(0, 8)}
                </strong>
                {' '}—{' '}
                <span style={{ color: 'var(--color-muted, #6b7280)', fontSize: 13 }}>
                  {confirmDeleteFacture.mission?.numeroMission || ''}
                </span>
              </p>
              
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-outline" onClick={() => setConfirmDeleteFacture(null)} style={{ minWidth: 110 }}>
                  {tf('common.cancel', 'إلغاء', 'Annuler')}
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(confirmDeleteFacture)} style={{ minWidth: 110 }}>
                  <Trash2 size={14} style={{ marginRight: 6 }} />
                  {tf('common.delete', 'حذف', 'Supprimer')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
