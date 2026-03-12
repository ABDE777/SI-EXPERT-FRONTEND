import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { garagesAPI } from '../api';
import {
  showSuccess,
  showError,
  showWarning,
} from '../components/Notification';
import {
  Building2,
  PlusCircle,
  Edit2,
  Trash2,
  Search,
  Phone,
  Mail,
  MapPin,
  Save,
  X,
} from 'lucide-react';

export default function GarageManagementPage() {
  const { t } = useTranslation();
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGarage, setEditingGarage] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    siret: '',
    adresse: '',
    ville: '',
    telephone: '',
    email: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadGarages();
  }, []);

  const loadGarages = async () => {
    try {
      const response = await garagesAPI.getAll();
      setGarages(response.data);
    } catch (err) {
      console.error('Error loading garages:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredGarages = garages.filter(
    (g) =>
      g.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.siret?.includes(searchTerm) ||
      g.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openForm = (garage = null) => {
    if (garage) {
      setEditingGarage(garage);
      setFormData({
        nom: garage.nom || '',
        siret: garage.siret || '',
        adresse: garage.adresse || '',
        ville: garage.ville || '',
        telephone: garage.telephone || '',
        email: garage.email || '',
      });
    } else {
      setEditingGarage(null);
      setFormData({
        nom: '',
        siret: '',
        adresse: '',
        ville: '',
        telephone: '',
        email: '',
      });
    }
    setIsFormOpen(true);
    setError('');
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingGarage(null);
    setFormData({
      nom: '',
      siret: '',
      adresse: '',
      ville: '',
      telephone: '',
      email: '',
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (editingGarage) {
        await garagesAPI.update(editingGarage.id, formData);
        showSuccess('Garage modifié avec succès');
      } else {
        await garagesAPI.create(formData);
        showSuccess('Garage créé avec succès');
      }
      closeForm();
      loadGarages();
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
      showError(err.response?.data?.message || t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (garageId) => {
    if (
      !confirm(
        t('garages.confirm_delete') ||
          'Êtes-vous sûr de vouloir supprimer ce garage ?'
      )
    ) {
      return;
    }

    try {
      await garagesAPI.delete(garageId);
      loadGarages();
      showSuccess('Garage supprimé avec succès');
    } catch (err) {
      showError(err.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>{t('garages.title') || 'Gestion des Garages'}</h1>
          <p>
            {t('garages.subtitle') || 'Gérez la liste des garages partenaires'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => openForm()}>
          <PlusCircle size={16} />
          {t('garages.add_btn') || 'Ajouter un garage'}
        </button>
      </div>

      {/* Search Bar */}
      <div className="card mb-4">
        <div className="card-body">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              placeholder={
                t('garages.search_placeholder') ||
                'Rechercher par nom, SIRET ou email...'
              }
              className="form-control"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* Garages List */}
      {loading ? (
        <div className="empty-state">
          <span className="loading-spin" style={{ width: 32, height: 32 }} />
        </div>
      ) : filteredGarages.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Building2 size={40} strokeWidth={1} />
          </div>
          <p>{searchTerm ? t('garages.no_results') : t('garages.empty')}</p>
          {!searchTerm && (
            <button className="btn btn-primary" onClick={() => openForm()}>
              <PlusCircle size={16} /> {t('garages.add_btn')}
            </button>
          )}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: 20,
          }}
        >
          {filteredGarages.map((garage) => (
            <div key={garage.id} className="card">
              <div className="card-header">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    flex: 1,
                  }}
                >
                  <Building2 size={18} color="var(--brand)" />
                  <span className="card-title" style={{ flex: 1 }}>
                    {garage.nom}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => openForm(garage)}
                    title={t('common.edit') || 'Modifier'}
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(garage.id)}
                    title={t('common.delete') || 'Supprimer'}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="card-body">
                {garage.siret && (
                  <div style={{ padding: '6px 0', fontSize: 13 }}>
                    <strong>SIRET:</strong>{' '}
                    <span
                      style={{
                        fontFamily: 'monospace',
                        background: 'var(--bg)',
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}
                    >
                      {garage.siret}
                    </span>
                  </div>
                )}
                {garage.adresse && (
                  <div
                    style={{
                      padding: '6px 0',
                      fontSize: 13,
                      display: 'flex',
                      gap: 6,
                      alignItems: 'flex-start',
                    }}
                  >
                    <MapPin
                      size={14}
                      style={{ marginTop: 2, flexShrink: 0 }}
                      color="var(--text-muted)"
                    />
                    <span style={{ color: 'var(--text-muted)' }}>
                      {garage.adresse}
                    </span>
                  </div>
                )}
                {garage.telephone && (
                  <div
                    style={{
                      padding: '6px 0',
                      fontSize: 13,
                      display: 'flex',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <Phone size={14} color="var(--text-muted)" />
                    <a
                      href={`tel:${garage.telephone}`}
                      style={{ color: 'var(--brand)', textDecoration: 'none' }}
                    >
                      {garage.telephone}
                    </a>
                  </div>
                )}
                {garage.email && (
                  <div
                    style={{
                      padding: '6px 0',
                      fontSize: 13,
                      display: 'flex',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <Mail size={14} color="var(--text-muted)" />
                    <a
                      href={`mailto:${garage.email}`}
                      style={{ color: 'var(--brand)', textDecoration: 'none' }}
                    >
                      {garage.email}
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={closeForm}>
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 600 }}
          >
            <div
              className="modal-title"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building2 size={18} />
                {editingGarage
                  ? t('garages.edit_title') || 'Modifier le garage'
                  : t('garages.add_title') || 'Ajouter un garage'}
              </span>
              <button className="btn btn-sm btn-outline" onClick={closeForm}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gap: 16 }}>
                {error && (
                  <div className="error-msg" style={{ margin: 0 }}>
                    {error}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">
                    {t('garages.form.nom_label') || 'Nom du garage'}{' '}
                    <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.nom}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, nom: e.target.value }))
                    }
                    required
                    placeholder={
                      t('garages.form.nom_placeholder') || 'Ex: Garage Central'
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {t('garages.form.siret_label') || 'Numéro SIRET'}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.siret}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, siret: e.target.value }))
                    }
                    placeholder={
                      t('garages.form.siret_placeholder') || '14 chiffres'
                    }
                    pattern="[0-9]{14}"
                    title={
                      t('garages.form.siret_invalid') ||
                      'Le SIRET doit comporter 14 chiffres'
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {t('garages.form.adresse_label') || 'Adresse'}{' '}
                    <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={formData.adresse}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, adresse: e.target.value }))
                    }
                    required
                    placeholder={
                      t('garages.form.adresse_placeholder') ||
                      'Adresse complète'
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {t('garages.form.ville_label') || 'Ville'}{' '}
                    <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.ville}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, ville: e.target.value }))
                    }
                    required
                    placeholder={
                      t('garages.form.ville_placeholder') || 'Ex: Casablanca'
                    }
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 12,
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">
                      {t('garages.form.telephone_label') || 'Téléphone'}
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      value={formData.telephone}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          telephone: e.target.value,
                        }))
                      }
                      placeholder={
                        t('garages.form.telephone_placeholder') ||
                        '01 23 45 67 89'
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      {t('garages.form.email_label') || 'Email'}
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder={
                        t('garages.form.email_placeholder') ||
                        'contact@garage.fr'
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer" style={{ marginTop: 24 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeForm}
                >
                  {t('common.cancel') || 'Annuler'}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <span
                      className="loading-spin"
                      style={{ width: 16, height: 16 }}
                    />
                  ) : (
                    <>
                      <Save size={14} />{' '}
                      {editingGarage
                        ? t('common.update') || 'Mettre à jour'
                        : t('common.create') || 'Créer'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
