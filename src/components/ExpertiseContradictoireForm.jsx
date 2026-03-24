import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { showSuccess, showError } from '../components/Notification';
import { Save, User, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { expertiseContradictoireAPI } from '../api';

const ACCORD_OPTIONS = ['OUI', 'NON', 'EN_ATTENTE'];

export default function ExpertiseContradictoireForm({ missionId, existingData, onSave }) {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const tf = (key, ar, fr) => {
    const val = t(key);
    return (val && val !== key) ? val : (langIsAr ? ar : fr);
  };

  const [formData, setFormData] = useState({
    nomExpertAdverse: existingData?.nomExpertAdverse || '',
    dateDemande: existingData?.dateDemande || '',
    dateDesignation: existingData?.dateDesignation || '',
    dateExpertise: existingData?.dateExpertise || '',
    accordExperts: existingData?.accordExperts || null,
    observation: existingData?.observation || '',
  });

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(existingData?.nomExpertAdverse ? (existingData?.dateDesignation ? 2 : 1) : 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        dateDemande: formData.dateDemande || new Date().toISOString().split('T')[0],
      };
      const r = await expertiseContradictoireAPI.createOrUpdate(missionId, payload);
      setFormData({ ...formData, ...r.data });
      showSuccess(tf('mission_detail.expertise_tab.saved', 'تم الحفظ', 'Expertise enregistrée'));
      onSave && onSave(r.data);
    } catch (err) {
      showError(err.response?.data?.message || tf('common.error', 'خطأ', 'Erreur'));
    } finally {
      setLoading(false);
    }
  };

  const handleInitier = async () => {
    if (!formData.nomExpertAdverse) {
      showError('Nom de l\'expert adverse requis');
      return;
    }
    setLoading(true);
    try {
      const r = await expertiseContradictoireAPI.initier(missionId, formData.nomExpertAdverse);
      setFormData({ ...formData, dateDemande: new Date().toISOString().split('T')[0] });
      setStep(1);
      showSuccess('Expertise contradictoire initiée');
    } catch (err) {
      showError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleDesigner = async () => {
    if (!formData.nomExpertAdverse) {
      showError('Nom de l\'expert adverse requis');
      return;
    }
    setLoading(true);
    try {
      const r = await expertiseContradictoireAPI.designer(missionId, formData.nomExpertAdverse);
      setFormData({ ...formData, dateDesignation: new Date().toISOString().split('T')[0] });
      setStep(2);
      showSuccess('Expert adverse désigné');
    } catch (err) {
      showError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: '2px solid var(--border-color, #e2e8f0)',
    borderRadius: '8px',
    background: 'var(--card-bg, #ffffff)',
    color: 'var(--text-color, #1a202c)',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    outline: 'none',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  };

  const inputFocusStyle = {
    ...inputStyle,
    borderColor: 'var(--primary, #3b82f6)',
    boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.1), 0 1px 3px rgba(0, 0, 0, 0.1)',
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

  const stepIndicatorStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '24px',
    position: 'relative'
  };

  const stepItemStyle = (isActive, isCompleted) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: isCompleted ? 'var(--success)' : (isActive ? 'var(--primary)' : 'var(--text-secondary)'),
    fontWeight: isActive ? '600' : '400'
  });

  return (
    <div className="card">
      <div className="card-header">
        <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User size={16} />
          {tf('mission_detail.expertise_tab.contradictoire', 'خبرة تناقضية', 'Expertise Contradictoire')}
        </h3>
      </div>
      <div className="card-body">
        {/* Step Indicator */}
        <div style={stepIndicatorStyle}>
          <div style={stepItemStyle(step >= 0, step >= 1)}>
            {step >= 1 ? <CheckCircle size={16} /> : <span>1.</span>}
            {tf('mission_detail.expertise_tab.step_initier', 'بدء', 'Initier')}
          </div>
          <div style={stepItemStyle(step >= 1, step >= 2)}>
            {step >= 2 ? <CheckCircle size={16} /> : <span>2.</span>}
            {tf('mission_detail.expertise_tab.step_designer', 'تعيين', 'Désigner')}
          </div>
          <div style={stepItemStyle(step >= 2, false)}>
            <span>3.</span>
            {tf('mission_detail.expertise_tab.step_completer', 'إكمال', 'Compléter')}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            
            {/* Expert Adverse */}
            <div style={formGroupStyle}>
              <label style={labelStyle}>
                {tf('mission_detail.expertise_tab.expert_adverse', 'الخبير الخصم', 'Expert adverse')}
              </label>
              <input
                type="text"
                style={inputStyle}
                value={formData.nomExpertAdverse || ''}
                onChange={e => setFormData({ ...formData, nomExpertAdverse: e.target.value })}
                placeholder={tf('mission_detail.expertise_tab.expert_adverse_placeholder', 'اسم الخبير...', 'Nom de l\'expert...')}
                disabled={step >= 1}
              />
            </div>

            {/* Date Demande */}
            {step >= 1 && (
              <div style={formGroupStyle}>
                <label style={labelStyle}>
                  {tf('mission_detail.expertise_tab.date_demande', 'تاريخ الطلب', 'Date demande')}
                </label>
                <input
                  type="date"
                  style={inputStyle}
                  value={formData.dateDemande || ''}
                  onChange={e => setFormData({ ...formData, dateDemande: e.target.value })}
                />
              </div>
            )}

            {/* Date Designation */}
            {step >= 2 && (
              <>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>
                    {tf('mission_detail.expertise_tab.date_designation', 'تاريخ التعيين', 'Date désignation')}
                  </label>
                  <input
                    type="date"
                    style={inputStyle}
                    value={formData.dateDesignation || ''}
                    onChange={e => setFormData({ ...formData, dateDesignation: e.target.value })}
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>
                    {tf('mission_detail.expertise_tab.date_expertise', 'تاريخ الخبرة', 'Date expertise')}
                  </label>
                  <input
                    type="date"
                    style={inputStyle}
                    value={formData.dateExpertise || ''}
                    onChange={e => setFormData({ ...formData, dateExpertise: e.target.value })}
                  />
                </div>

                {/* Accord Experts */}
                <div style={formGroupStyle}>
                  <label style={labelStyle}>
                    {tf('mission_detail.expertise_tab.accord_experts', 'اتفاق الخبراء', 'Accord experts')}
                  </label>
                  <select
                    style={inputStyle}
                    value={formData.accordExperts || ''}
                    onChange={e => setFormData({ ...formData, accordExperts: e.target.value })}
                  >
                    <option value="">-- Sélectionner --</option>
                    {ACCORD_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>
                        {t(`mission_detail.expertise_tab.accord_options.${opt}`) || opt}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Observations */}
            <div style={{ ...formGroupStyle, gridColumn: 'span 2' }}>
              <label style={labelStyle}>
                {tf('mission_detail.expertise_tab.observation', 'ملاحظات', 'Observations')}
              </label>
              <textarea
                style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                value={formData.observation || ''}
                onChange={e => setFormData({ ...formData, observation: e.target.value })}
                placeholder={tf('mission_detail.expertise_tab.observation_placeholder', 'أدخل ملاحظات...', 'Saisir observations...')}
              />
            </div>
          </div>

          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            {step === 0 && (
              <button type="button" className="btn btn-primary" onClick={handleInitier} disabled={loading}>
                {tf('mission_detail.expertise_tab.initier', 'بدء', 'Initier')}
              </button>
            )}
            {step === 1 && (
              <button type="button" className="btn btn-primary" onClick={handleDesigner} disabled={loading}>
                {tf('mission_detail.expertise_tab.designer', 'تعيين', 'Désigner')}
              </button>
            )}
            {step >= 2 && (
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Save size={16} /> {tf('common.save', 'حفظ', 'Enregistrer')}
              </button>
            )}
          </div>
        </form>

        {/* Status badges */}
        {existingData && (
          <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {existingData.dateDemande && (
              <span className="badge badge-blue">
                <Calendar size={12} /> Demande: {new Date(existingData.dateDemande).toLocaleDateString()}
              </span>
            )}
            {existingData.dateDesignation && (
              <span className="badge badge-purple">
                <User size={12} /> Désignation: {new Date(existingData.dateDesignation).toLocaleDateString()}
              </span>
            )}
            {existingData.dateExpertise && (
              <span className="badge badge-green">
                <CheckCircle size={12} /> Expertise: {new Date(existingData.dateExpertise).toLocaleDateString()}
              </span>
            )}
            {existingData.accordExperts && (
              <span className={`badge ${
                existingData.accordExperts === 'OUI' ? 'badge-green' : 
                existingData.accordExperts === 'NON' ? 'badge-red' : 'badge-blue'
              }`}>
                {existingData.accordExperts === 'OUI' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                {t('mission_detail.expertise_tab.accord_experts', 'Accord experts', 'Accord experts')}: {
                  t(`mission_detail.expertise_tab.accord_options.${existingData.accordExperts}`) || existingData.accordExperts
                }
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
