import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { missionsAPI } from '../api';
import {
  Search,
  RefreshCw,
  Inbox,
  AlertTriangle,
  ArrowRight,
  Filter,
  X,
} from 'lucide-react';
import { showError } from '../components/Notification';

const STATUS_BADGE = {
  NOUVELLE: { cls: 'badge-blue' },
  ACCEPTEE: { cls: 'badge-green' },
  REFUSEE: { cls: 'badge-red' },
  EN_COURS: { cls: 'badge-purple' },
  EN_CARENCE: { cls: 'badge-orange' },
  CLOTUREE: { cls: 'badge-gray' },
};

export default function MissionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statutFilter, setStatutFilter] = useState(
    searchParams.get('statut') || ''
  );
  const [search, setSearch] = useState('');
  const [selectedMission, setSelectedMission] = useState(null);

  // Advanced search filters
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    dateCreationDu: searchParams.get('dateDu') || '',
    dateCreationAu: searchParams.get('dateAu') || '',
    referenceSinistre: searchParams.get('reference') || '',
    numeroPolice: searchParams.get('police') || '',
    parcours: searchParams.get('parcours') || '',
    statut: searchParams.get('statut') || '',
  });

  const load = () => {
    setLoading(true);

    // On prépare les paramètres pour l'API
    const apiParams = {
      dateDu: filters.dateCreationDu
        ? new Date(filters.dateCreationDu).toISOString()
        : undefined,
      dateAu: filters.dateCreationAu
        ? new Date(filters.dateCreationAu).toISOString()
        : undefined,
      referenceSinistre: filters.referenceSinistre || undefined,
      numeroPolice: filters.numeroPolice || undefined,
      parcours: filters.parcours || undefined,
      statut: filters.statut || undefined,
    };

    missionsAPI
      .rechercher(apiParams)
      .then((r) => {
        console.log('Missions loaded:', r.data);
        setMissions(Array.isArray(r.data.content) ? r.data.content : []);
      })
      .catch((err) => {
        console.error('Error loading missions:', err);
        showError('Erreur lors du chargement des missions');
        setMissions([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filters]);

  // Auto-select if only one result
  useEffect(() => {
    const filteredMissions = Array.isArray(missions)
      ? missions.filter(
          (m) =>
            !search ||
            m.referenceSinistre?.toLowerCase().includes(search.toLowerCase()) ||
            m.nomAssure?.toLowerCase().includes(search.toLowerCase())
        )
      : [];

    if (!loading && filteredMissions.length === 1) {
      setSelectedMission(filteredMissions[0]);
    } else if (filteredMissions.length === 0) {
      setSelectedMission(null);
    }
  }, [loading, missions, search]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      dateCreationDu: '',
      dateCreationAu: '',
      referenceSinistre: '',
      numeroPolice: '',
      parcours: '',
      statut: '',
    });
    setSearchParams({});
    setShowFilters(false);
  };

  const handleAccepter = (id) => {
    if (!window.confirm('Voulez-vous vraiment accepter cette mission ?'))
      return;
    missionsAPI
      .accepter(id)
      .then(() => {
        load(); // Refresh the list
        setSelectedMission(null);
      })
      .catch((err) => showError("Erreur lors de l'acceptation de la mission"));
  };

  const handleRefuser = (id) => {
    const motif = window.prompt('Veuillez saisir le motif du refus :');
    if (!motif) return;
    missionsAPI
      .refuser(id, motif)
      .then(() => {
        load(); // Refresh the list
        setSelectedMission(null);
      })
      .catch((err) => showError('Erreur lors du refus de la mission'));
  };

  const filtered = Array.isArray(missions)
    ? missions.filter(
        (m) =>
          !search ||
          m.referenceSinistre?.toLowerCase().includes(search.toLowerCase()) ||
          m.nomAssure?.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{t('missions.title')}</h1>
          <p>{t('missions.subtitle')}</p>
        </div>
      </div>

      <div className="search-bar">
        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            id="search-missions"
            type="text"
            className="form-control"
            placeholder={t('missions.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32 }}
          />
        </div>
        <button
          className={`btn ${showFilters ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setShowFilters(!showFilters)}
          title="Filtres avancés"
        >
          <Filter size={15} />
          {t('missions.filters') || ' Filtres'}
        </button>
        <button className="btn btn-outline" onClick={load} title="Actualiser">
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="card" style={{ marginTop: 16 }}>
          <div
            className="card-header"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="card-title">{t('missions.advanced_filters')}</span>
            <button className="btn btn-sm btn-outline" onClick={resetFilters}>
              <X size={14} />
              {t('common.reset') || 'Réinitialiser'}
            </button>
          </div>
          <div
            style={{
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
            }}
          >
            {/* Date Creation Du */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {t('missions.form.date_creation_du') || 'Date création Du'}
              </label>
              <input
                type="date"
                className="form-control"
                value={filters.dateCreationDu}
                onChange={(e) =>
                  handleFilterChange('dateCreationDu', e.target.value)
                }
                style={{ fontSize: 13 }}
              />
            </div>

            {/* Date Creation Au */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {t('missions.form.date_creation_au') || 'Date création Au'}
              </label>
              <input
                type="date"
                className="form-control"
                value={filters.dateCreationAu}
                onChange={(e) =>
                  handleFilterChange('dateCreationAu', e.target.value)
                }
                style={{ fontSize: 13 }}
              />
            </div>

            {/* Reference Sinistre */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {t('missions.form.reference_sinistre') || 'Référence Sinistre'}
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="SIN-2026-XXX"
                value={filters.referenceSinistre}
                onChange={(e) =>
                  handleFilterChange('referenceSinistre', e.target.value)
                }
                style={{ fontSize: 13 }}
              />
            </div>

            {/* Numero Police / N° Mission */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {t('missions.form.numero_police') || 'N° de Police / Mission'}
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="MIS-XXXXXX"
                value={filters.numeroPolice}
                onChange={(e) =>
                  handleFilterChange('numeroPolice', e.target.value)
                }
                style={{ fontSize: 13 }}
              />
            </div>

            {/* Parcours */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {t('missions.form.parcours') || 'Parcours'}
              </label>
              <select
                className="form-control"
                value={filters.parcours}
                onChange={(e) => handleFilterChange('parcours', e.target.value)}
                style={{ fontSize: 13 }}
              >
                <option value="">
                  {t('missions.all_parcours') || 'Tous les parcours'}
                </option>
                <option value="COMPLET">
                  {t('parcours.COMPLET') || 'Complet'}
                </option>
                <option value="SIMPLIFIE">
                  {t('parcours.SIMPLIFIE') || 'Simplifié'}
                </option>
                <option value="HONORAIRE">
                  {t('parcours.HONORAIRE') || 'Honoraire'}
                </option>
              </select>
            </div>

            {/* Etat de la Mission */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {t('missions.form.etat') || 'Etat de la mission'}
              </label>
              <select
                className="form-control"
                value={filters.statut}
                onChange={(e) => handleFilterChange('statut', e.target.value)}
                style={{ fontSize: 13 }}
              >
                <option value="">
                  {t('missions.tous_etats') || 'Tous les états'}
                </option>
                <option value="NOUVELLE">
                  {t('statuts.NOUVELLE') || 'Nouvelle mission'}
                </option>
                <option value="ACCEPTEE">
                  {t('statuts.ACCEPTEE') || 'Acceptée'}
                </option>
                <option value="EN_COURS">
                  {t('statuts.EN_COURS') || 'En cours'}
                </option>
                <option value="EN_CARENCE">
                  {t('statuts.EN_CARENCE') || 'En carence'}
                </option>
                <option value="REFUSEE">
                  {t('statuts.REFUSEE') || 'Refusée'}
                </option>
                <option value="CLOTUREE">
                  {t('statuts.CLOTUREE') || 'Clôturée'}
                </option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center' }}>
              <span className="loading-spin dark" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <Inbox size={40} strokeWidth={1} />
              </div>
              <p>{t('missions.no_missions')}</p>
            </div>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>
                      {t('missions.select') || 'Sélection'}
                    </th>
                    <th>{t('missions.ref_sinistre') || 'Réf Sinistre'}</th>
                    <th>
                      {t('missions.immatriculation') || 'Immatriculation'}
                    </th>
                    <th>{t('missions.date_sinistre') || 'Date sinistre'}</th>
                    <th>{t('missions.date_creation') || 'Date création'}</th>
                    <th>
                      {t('missions.date_affectation') || 'Date affectation'}
                    </th>
                    <th>{t('missions.parcours') || 'Parcours'}</th>
                    <th>
                      {t('missions.statut_mission') || 'Statut de la mission'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((m) => {
                    const s = STATUS_BADGE[m.statut] || { cls: 'badge-gray' };
                    const dateCreation = m.dateCreation
                      ? new Date(m.dateCreation).toLocaleDateString('fr-FR')
                      : '—';
                    const dateAffectation = m.dateAffectation
                      ? new Date(m.dateAffectation).toLocaleDateString('fr-FR')
                      : '—';
                    const dateSinistre = '—'; // Not available in current DTO
                    const isSelected = selectedMission?.id === m.id;

                    return (
                      <tr
                        key={m.id}
                        onClick={() => setSelectedMission(m)}
                        style={{
                          backgroundColor: isSelected
                            ? 'rgba(0, 123, 255, 0.1)'
                            : 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <td>
                          <input
                            type="radio"
                            name="mission-select"
                            checked={isSelected}
                            onChange={() => setSelectedMission(m)}
                            style={{ cursor: 'pointer' }}
                          />
                        </td>
                        <td>
                          <strong>{m.referenceSinistre}</strong>
                        </td>
                        <td>{m.immatriculation || '—'}</td>
                        <td>{dateSinistre}</td>
                        <td>{dateCreation}</td>
                        <td>{dateAffectation}</td>
                        <td>
                          <span
                            className="badge badge-purple"
                            style={{ fontSize: 10 }}
                          >
                            {t(`parcours.${m.parcours}`) || m.parcours || '—'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${s.cls}`}>
                            {t(`statuts.${m.statut}`) || m.statut}
                          </span>
                          {m.enCarence && (
                            <span
                              className="badge badge-orange"
                              style={{ marginLeft: 4, gap: 3 }}
                            >
                              <AlertTriangle size={10} /> {t('common.carence')}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mission Detail Section */}
              {selectedMission && (
                <div
                  style={{
                    marginTop: 20,
                    padding: 20,
                    borderTop: '2px solid var(--border-color)',
                    backgroundColor: 'var(--card-bg)',
                  }}
                >
                  <h3 style={{ marginBottom: 16, color: 'var(--primary)' }}>
                    {t('missions.detail_mission') ||
                      'Détail de la mission sélectionnée'}
                  </h3>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: 16,
                    }}
                  >
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Référence Sinistre
                      </label>
                      <div style={{ fontWeight: 500 }}>
                        {selectedMission.referenceSinistre}
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Numéro de Mission
                      </label>
                      <div style={{ fontWeight: 500 }}>
                        {selectedMission.numeroMission}
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Assuré
                      </label>
                      <div style={{ fontWeight: 500 }}>
                        {selectedMission.nomAssure}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {selectedMission.telephoneAssure}
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Véhicule
                      </label>
                      <div style={{ fontWeight: 500 }}>
                        {selectedMission.marqueVehicule}{' '}
                        {selectedMission.modeleVehicule}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {selectedMission.immatriculation}
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Type de Mission
                      </label>
                      <div>
                        <span className="badge badge-purple">
                          {t(`type_mission.${selectedMission.typeMission}`) ||
                            selectedMission.typeMission?.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Parcours
                      </label>
                      <div>
                        <span className="badge badge-purple">
                          {t(`parcours.${selectedMission.parcours}`) ||
                            selectedMission.parcours}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Statut
                      </label>
                      <div>
                        <span
                          className={`badge ${STATUS_BADGE[selectedMission.statut]?.cls || 'badge-gray'}`}
                        >
                          {t(`statuts.${selectedMission.statut}`) ||
                            selectedMission.statut}
                        </span>
                        {selectedMission.enCarence && (
                          <span
                            className="badge badge-orange"
                            style={{ marginLeft: 4 }}
                          >
                            <AlertTriangle size={10} /> {t('common.carence')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: 'var(--text-muted)',
                          marginBottom: 4,
                        }}
                      >
                        Date de Création
                      </label>
                      <div>
                        {new Date(selectedMission.dateCreation).toLocaleString(
                          'fr-FR'
                        )}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-primary"
                      onClick={() =>
                        navigate(`/missions/${selectedMission.id}`)
                      }
                    >
                      {t('missions.open_detail') || 'Voir le détail'}{' '}
                      <ArrowRight size={13} />
                    </button>
                    {selectedMission.statut === 'NOUVELLE' && (
                      <>
                        <button
                          className="btn btn-success"
                          onClick={() => handleAccepter(selectedMission.id)}
                        >
                          {t('missions.accepter') || 'Accepter'}
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleRefuser(selectedMission.id)}
                        >
                          {t('missions.refuser') || 'Refuser'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
