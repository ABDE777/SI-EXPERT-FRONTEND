import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/authSlice';
import { missionsAPI, usersAPI, garagesAPI } from '../api';
import carsData from '../data/cars.json';
import { showError, showSuccess } from '../components/Notification';
import { ArrowLeft, Save, User, Car, Calendar, FileText, Building2 } from 'lucide-react';

export default function CreateMissionPage() {
  const { t, i18n } = useTranslation();
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const pageDir = langIsAr ? 'rtl' : 'ltr';
  const pageAlign = langIsAr ? 'right' : 'left';

  const tf = (key, ar, fr) => {
    const val = t(key);
    if (val && val !== key) return val;
    return langIsAr ? ar : fr;
  };

  const [loading, setLoading] = useState(false);
  const [experts, setExperts] = useState([]);
  const [garages, setGarages] = useState([]);
  const [formData, setFormData] = useState({
    referenceSinistre: '',
    numeroPolice: '',
    nomAssure: '',
    telephoneAssure: '',
    immatriculation: '',
    marqueVehicule: '',
    modeleVehicule: '',
    anneeVehicule: '',
    dateSinistre: '',
    typeMission: 'COMPLET',
    parcours: 'COMPLET',
    expertId: '',
    garageId: '',
  });

  const availableModels = formData.marqueVehicule
    ? carsData.find(c => c.brand.toLowerCase() === formData.marqueVehicule.toLowerCase())?.models || []
    : [];

  const currentYear = new Date().getFullYear();
  const yearsList = Array.from(new Array(40), (_, index) => currentYear + 1 - index);

  useEffect(() => {
    loadExperts();
    loadGarages();
  }, []);

  const loadExperts = async () => {
    try {
      const response = await usersAPI.getExperts();
      setExperts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error loading experts:', err);
    }
  };

  const loadGarages = async () => {
    try {
      const response = await garagesAPI.getAll(true);
      setGarages(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error loading garages:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        expertId: formData.expertId || null,
        garageId: formData.garageId || null,
        anneeVehicule: formData.anneeVehicule ? parseInt(formData.anneeVehicule) : null,
      };

      const response = await missionsAPI.create(payload);
      // Handle ApiResponse structure
      if (response.success) {
        showSuccess('Mission créée avec succès');
        navigate('/missions');
      } else {
        throw new Error(response.message || 'Erreur lors de la création');
      }
    } catch (err) {
      showError(err.response?.data?.message || err.message || 'Erreur lors de la création de la mission');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const inputClass = 'form-control';
  const labelClass = 'form-label';

  return (
    <div className="page" style={{ direction: pageDir, textAlign: pageAlign }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <button className="btn btn-sm btn-outline" onClick={() => navigate('/missions')}>
              <ArrowLeft size={14} /> {tf('common.back', 'رجوع', 'Retour')}
            </button>
          </div>
          <h1>{tf('missions.create_title', 'إنشاء مهمة جديدة', 'Créer une nouvelle mission')}</h1>
          <p>{tf('missions.create_subtitle', 'أدخل معلومات الحادث والمركبة', 'Remplissez les informations du sinistre et du véhicule')}</p>
        </div>
      </div>

      <datalist id="makes-list">
        {carsData.map(car => (
          <option key={car.brand} value={car.brand} />
        ))}
      </datalist>
      <datalist id="models-list">
        {availableModels.map(model => (
          <option key={model} value={model} />
        ))}
      </datalist>
      <datalist id="years-list">
        {yearsList.map(year => (
          <option key={year} value={year} />
        ))}
      </datalist>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <FileText size={16} />
            <span className="card-title">{tf('missions.sections.sinistre', 'معلومات الحادث', 'Informations Sinistre')}</span>
          </div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.reference_sinistre', 'مرجع الحادث', 'Référence Sinistre')} *
              </label>
              <input
                type="text"
                className={inputClass}
                value={formData.referenceSinistre}
                onChange={(e) => handleInputChange('referenceSinistre', e.target.value)}
                placeholder="SIN-2026-XXX"
                required
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.numero_police', 'رقم الوثيقة', 'Numéro de Police')}
              </label>
              <input
                type="text"
                className={inputClass}
                value={formData.numeroPolice}
                onChange={(e) => handleInputChange('numeroPolice', e.target.value)}
                placeholder="POL-XXX"
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.date_sinistre', 'تاريخ الحادث', 'Date du Sinistre')} *
              </label>
              <input
                type="date"
                className={inputClass}
                value={formData.dateSinistre}
                onChange={(e) => handleInputChange('dateSinistre', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.type_mission', 'نوع المهمة', 'Type de Mission')} *
              </label>
              <select
                className={inputClass}
                value={formData.typeMission}
                onChange={(e) => handleInputChange('typeMission', e.target.value)}
                required
              >
                <option value="COMPLET">{tf('parcours.COMPLET', 'كامل', 'Complet')}</option>
                <option value="SIMPLIFIE">{tf('parcours.SIMPLIFIE', 'مبسّط', 'Simplifié')}</option>
                <option value="HONORAIRE">{tf('parcours.HONORAIRE', 'أتعاب', 'Honoraire')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <User size={16} />
            <span className="card-title">{tf('missions.sections.assure', 'معلومات المؤمَّن', 'Informations Assuré')}</span>
          </div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.nom_assure', 'اسم المؤمَّن', 'Nom Assuré')} *
              </label>
              <input
                type="text"
                className={inputClass}
                value={formData.nomAssure}
                onChange={(e) => handleInputChange('nomAssure', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.telephone_assure', 'هاتف المؤمَّن', 'Téléphone Assuré')} *
              </label>
              <input
                type="tel"
                className={inputClass}
                value={formData.telephoneAssure}
                onChange={(e) => handleInputChange('telephoneAssure', e.target.value)}
                placeholder="+212 XXXXXXXXXX"
                required
              />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <Car size={16} />
            <span className="card-title">{tf('missions.sections.vehicule', 'معلومات المركبة', 'Informations Véhicule')}</span>
          </div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.immatriculation', 'الترقيم', 'Immatriculation')} *
              </label>
              <input
                type="text"
                className={inputClass}
                value={formData.immatriculation}
                onChange={(e) => handleInputChange('immatriculation', e.target.value)}
                placeholder="XXXXXX-XX"
                required
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.marque', 'الماركة', 'Marque')} *
              </label>
              <input
                type="text"
                className={inputClass}
                value={formData.marqueVehicule}
                onChange={(e) => handleInputChange('marqueVehicule', e.target.value)}
                placeholder="RENAULT, DACIA..."
                list="makes-list"
                required
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.modele', 'الموديل', 'Modèle')} *
              </label>
              <input
                type="text"
                className={inputClass}
                value={formData.modeleVehicule}
                onChange={(e) => handleInputChange('modeleVehicule', e.target.value)}
                placeholder="CLIO 5, LOGAN..."
                list="models-list"
                required
              />
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.annee', 'السنة', 'Année')}
              </label>
              <input
                type="number"
                className={inputClass}
                value={formData.anneeVehicule}
                onChange={(e) => handleInputChange('anneeVehicule', e.target.value)}
                placeholder="2020"
                min="1900"
                max="2030"
                list="years-list"
              />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header">
            <Building2 size={16} />
            <span className="card-title">{tf('missions.sections.affectation', 'الإسناد', 'Affectation')}</span>
          </div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.expert', 'الخبير', 'Expert')}
              </label>
              <select
                className={inputClass}
                value={formData.expertId}
                onChange={(e) => handleInputChange('expertId', e.target.value)}
              >
                <option value="">
                  {tf('missions.form.no_expert', 'بدون خبير', 'Aucun expert')}
                </option>
                {experts.map(expert => (
                  <option key={expert.id} value={expert.id}>
                    {expert.nom} {expert.prenom} {expert.numeroAgrement ? `(${expert.numeroAgrement})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className={labelClass}>
                {tf('missions.form.garage', 'المرآب', 'Garage')}
              </label>
              <select
                className={inputClass}
                value={formData.garageId}
                onChange={(e) => handleInputChange('garageId', e.target.value)}
              >
                <option value="">
                  {tf('missions.form.no_garage', 'بدون مرآب', 'Aucun garage')}
                </option>
                {garages.map(garage => (
                  <option key={garage.id} value={garage.id}>
                    {garage.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/missions')}
            disabled={loading}
          >
            {tf('common.cancel', 'إلغاء', 'Annuler')}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            <Save size={16} />
            {loading ? tf('common.saving', 'جاري الحفظ...', 'Enregistrement...') : tf('missions.create_btn', 'إنشاء المهمة', 'Créer la mission')}
          </button>
        </div>
      </form>
    </div>
  );
}
