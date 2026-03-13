import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { showSuccess, showError } from '../components/Notification';
import { Save, Upload, Calculator, FileText } from 'lucide-react';
import { expertiseAvantAPI } from '../api';

const ETAT_VEHICULE_OPTIONS = [
  'BON_ETAT',
  'ETAT_MOYEN',
  'MAUVAIS_ETAT',
  'TRES_MAUVAIS_ETAT'
];

export default function ExpertiseAvantForm({ missionId, existingData, onSave }) {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const tf = (key, ar, fr) => {
    const val = t(key);
    return (val && val !== key) ? val : (langIsAr ? ar : fr);
  };

  const [formData, setFormData] = useState({
    dateExpertise: existingData?.dateExpertise || '',
    ville: existingData?.ville || '',
    adresse: existingData?.adresse || '',
    kilometrage: existingData?.kilometrage || '',
    etatVehicule: existingData?.etatVehicule || 'BON_ETAT',
    estimationDommage: existingData?.estimationDommage || '',
    reforme: existingData?.reforme || false,
    vvadeCalculee: existingData?.vvadeCalculee || null,
    tauxVvade: existingData?.tauxVvade || null,
    observation: existingData?.observation || '',
    entretienVehicule: existingData?.entretienVehicule || '',
    urlCarnetEntretien: existingData?.urlCarnetEntretien || null,
  });

  const [loading, setLoading] = useState(false);
  const [carnetFile, setCarnetFile] = useState(null);
  const [vvadeResult, setVvadeResult] = useState(null);

  // VVADE calculation modal
  const [showVvadeModal, setShowVvadeModal] = useState(false);
  const [vvadeInputs, setVvadeInputs] = useState({
    valeurVehicule: '',
    coutReparation: '',
    valeurEpaves: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        kilometrage: formData.kilometrage ? parseInt(formData.kilometrage) : null,
        estimationDommage: formData.estimationDommage ? parseFloat(formData.estimationDommage) : null,
        vvadeCalculee: formData.vvadeCalculee ? parseFloat(formData.vvadeCalculee) : null,
        tauxVvade: formData.tauxVvade ? parseFloat(formData.tauxVvade) : null,
      };
      const r = await expertiseAvantAPI.createOrUpdate(missionId, payload);
      setFormData({ ...formData, ...r.data });
      showSuccess(tf('mission_detail.expertise_tab.saved', 'تم الحفظ', 'Expertise enregistrée'));
      onSave && onSave(r.data);
    } catch (err) {
      showError(err.response?.data?.message || tf('common.error', 'خطأ', 'Erreur'));
    } finally {
      setLoading(false);
    }
  };

  const handleUploadCarnet = async () => {
    if (!carnetFile) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('file', carnetFile);
    try {
      const r = await expertiseAvantAPI.uploadCarnetEntretien(missionId, fd);
      setFormData({ ...formData, urlCarnetEntretien: r.data.urlCarnetEntretien });
      setCarnetFile(null);
      showSuccess(tf('mission_detail.expertise_tab.carnet_uploaded', 'تم رفع carnet', 'Carnet uploaded'));
    } catch (err) {
      showError(err.response?.data?.message || 'Upload error');
    } finally {
      setLoading(false);
    }
  };

  const handleCalculerVVADE = async () => {
    try {
      const payload = {
        valeurVehicule: parseFloat(vvadeInputs.valeurVehicule) || 0,
        coutReparation: parseFloat(vvadeInputs.coutReparation) || 0,
        valeurEpaves: parseFloat(vvadeInputs.valeurEpaves) || 0,
      };
      const r = await expertiseAvantAPI.calculerVVADE(missionId, payload);
      setVvadeResult(r.data);
      setFormData({
        ...formData,
        vvadeCalculee: r.data.vvadeCalculee?.toString() || '',
        tauxVvade: r.data.tauxVvade?.toString() || '',
        reforme: r.data.estIrreparable || false,
      });
    } catch (err) {
      showError('Erreur calcul VVADE');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    background: 'var(--card-bg)',
    color: 'var(--text-color)',
    fontSize: '14px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '4px',
    fontWeight: '500',
    fontSize: '13px',
    color: 'var(--text-secondary)'
  };

  const formGroupStyle = {
    marginBottom: '16px'
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={16} />
          {tf('mission_detail.expertise_tab.avant', 'خبرة قبل الإصلاح', 'Expertise Avant Réparation')}
        </h3>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            
            {/* Date Expertise */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.date_expertise', 'تاريخ الخبرة', 'Date expertise')}</label>
              <input
                type="date"
                style={inputStyle}
                value={formData.dateExpertise || ''}
                onChange={e => setFormData({ ...formData, dateExpertise: e.target.value })}
              />
            </div>

            {/* Ville */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.ville', 'المدينة', 'Ville')}</label>
              <input
                type="text"
                style={inputStyle}
                value={formData.ville || ''}
                onChange={e => setFormData({ ...formData, ville: e.target.value })}
                placeholder={tf('mission_detail.expertise_tab.ville_placeholder', 'أدخل المدينة', 'Ville')}
              />
            </div>

            {/* Adresse */}
            <div style={{ ...formGroupStyle, gridColumn: 'span 2' }}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.adresse', 'العنوان', 'Adresse')}</label>
              <input
                type="text"
                style={inputStyle}
                value={formData.adresse || ''}
                onChange={e => setFormData({ ...formData, adresse: e.target.value })}
                placeholder={tf('mission_detail.expertise_tab.adresse_placeholder', 'أدخل العنوان', 'Adresse')}
              />
            </div>

            {/* Kilométrage */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.kilometrage', 'عدد الكيلومترات', 'Kilométrage')}</label>
              <input
                type="number"
                style={inputStyle}
                value={formData.kilometrage || ''}
                onChange={e => setFormData({ ...formData, kilometrage: e.target.value })}
                placeholder="km"
              />
            </div>

            {/* État du véhicule */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.etat_vehicule', 'حالة المركبة', 'État du véhicule')}</label>
              <select
                style={inputStyle}
                value={formData.etatVehicule || 'BON_ETAT'}
                onChange={e => setFormData({ ...formData, etatVehicule: e.target.value })}
              >
                {ETAT_VEHICULE_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>

            {/* Estimation des dommages */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.estimation_dommage', 'تقدير الأضرار', 'Estimation dommages')}</label>
              <input
                type="number"
                step="0.01"
                style={inputStyle}
                value={formData.estimationDommage || ''}
                onChange={e => setFormData({ ...formData, estimationDommage: e.target.value })}
                placeholder="€"
              />
            </div>

            {/* Entretien véhicule */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.entretien', 'صيانة المركبة', 'Entretien véhicule')}</label>
              <textarea
                style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
                value={formData.entretienVehicule || ''}
                onChange={e => setFormData({ ...formData, entretienVehicule: e.target.value })}
                placeholder={tf('mission_detail.expertise_tab.entretien_placeholder', 'وصف الصيانة...', 'Description entretien...')}
              />
            </div>

            {/* Carnet d'entretien upload */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.carnet_entretien', 'كتاب الصيانة', 'Carnet d\'entretien')}</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={e => setCarnetFile(e.target.files[0])}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleUploadCarnet}
                  disabled={!carnetFile || loading}
                >
                  <Upload size={14} />
                </button>
              </div>
              {formData.urlCarnetEntretien && (
                <div style={{ fontSize: '12px', color: 'var(--success)', marginTop: '4px' }}>
                  ✓ {tf('mission_detail.expertise_tab.carnet_uploaded', 'Carnet téléchargé', 'Carnet téléchargé')}
                </div>
              )}
            </div>

            {/* VVADE Button */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.vvade', 'VVADE', 'VVADE')}</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setShowVvadeModal(true)}
                >
                  <Calculator size={14} /> {tf('mission_detail.expertise_tab.calculer_vvade', 'حساب VVADE', 'Calculer VVADE')}
                </button>
                {formData.tauxVvade && (
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Taux: {formData.tauxVvade}%
                  </span>
                )}
              </div>
            </div>

            {/* Réforme checkbox */}
            <div style={{ ...formGroupStyle, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                id="reforme"
                checked={formData.reforme || false}
                onChange={e => setFormData({ ...formData, reforme: e.target.checked })}
              />
              <label htmlFor="reforme" style={{ margin: 0, cursor: 'pointer' }}>
                {tf('mission_detail.expertise_tab.reforme', 'إعلان خردة', 'Déclarer en réforme')}
              </label>
            </div>

            {/* Observations */}
            <div style={{ ...formGroupStyle, gridColumn: 'span 2' }}>
              <label style={labelStyle}>{tf('mission_detail.expertise_tab.observation', 'ملاحظات', 'Observations')}</label>
              <textarea
                style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                value={formData.observation || ''}
                onChange={e => setFormData({ ...formData, observation: e.target.value })}
                placeholder={tf('mission_detail.expertise_tab.observation_placeholder', 'أدخل ملاحظات...', 'Saisir observations...')}
              />
            </div>
          </div>

          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} /> {tf('common.save', 'حفظ', 'Enregistrer')}
            </button>
          </div>
        </form>
      </div>

      {/* VVADE Modal */}
      {showVvadeModal && (
        <div className="modal-overlay" onClick={() => setShowVvadeModal(false)}>
          <div className="modal" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{tf('mission_detail.expertise_tab.calculer_vvade', 'حساب VVADE', 'Calculer VVADE')}</h3>
            </div>
            <div className="modal-body">
              <div style={formGroupStyle}>
                <label style={labelStyle}>Valeur du véhicule (€)</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={vvadeInputs.valeurVehicule}
                  onChange={e => setVvadeInputs({ ...vvadeInputs, valeurVehicule: e.target.value })}
                />
              </div>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Coût réparation (€)</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={vvadeInputs.coutReparation}
                  onChange={e => setVvadeInputs({ ...vvadeInputs, coutReparation: e.target.value })}
                />
              </div>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Valeur épaves (€)</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={vvadeInputs.valeurEpaves}
                  onChange={e => setVvadeInputs({ ...vvadeInputs, valeurEpaves: e.target.value })}
                />
              </div>
              {vvadeResult && (
                <div className="card" style={{ marginTop: '16px', background: vvadeResult.estIrreparable ? 'rgba(244, 67, 54, 0.1)' : 'rgba(76, 175, 80, 0.1)' }}>
                  <div style={{ fontSize: '14px' }}>
                    <div><strong>Seuil économique:</strong> {vvadeResult.seuilEconomique?.toFixed(2)} €</div>
                    <div><strong>Total perte:</strong> {vvadeResult.totalPerte?.toFixed(2)} €</div>
                    <div><strong>Taux VVADE:</strong> {vvadeResult.tauxVvade?.toFixed(2)}%</div>
                    <div style={{ marginTop: '8px', fontWeight: 'bold', color: vvadeResult.estIrreparable ? 'var(--error)' : 'var(--success)' }}>
                      {vvadeResult.estIrreparable 
                        ? '⚠ Véhicule économiquement irréparable' 
                        : '✓ Véhicule réparable économiquement'}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowVvadeModal(false)}>
                {tf('common.cancel', 'إلغاء', 'Annuler')}
              </button>
              <button className="btn btn-primary" onClick={handleCalculerVVADE}>
                <Calculator size={14} /> {tf('mission_detail.expertise_tab.calculer', 'حساب', 'Calculer')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
