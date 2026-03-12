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
  User,
  Shield,
  Tag,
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

function DetailItem({ label, value, subValue }) {
  return (
    <div>
      <label
        style={{
          fontSize: 12,
          color: 'var(--text-muted)',
          marginBottom: 4,
          display: 'block',
        }}
      >
        {label}
      </label>
      <div style={{ fontWeight: 500, fontSize: 14 }}>{value || '—'}</div>
      {subValue && (
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {subValue}
        </div>
      )}
    </div>
  );
}

export default function MissionsPage() {
  const { t, i18n } = useTranslation();
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');
  const tableDir = langIsAr ? 'rtl' : 'ltr';
  const tableAlign = langIsAr ? 'right' : 'left';
  const tf = (key, ar, fr) => {
    const val = t(key);
    if (val && val !== key) return val;
    return langIsAr ? ar : fr;
  };
  const statusLabel = (statut) =>
    tf(
      `statuts.${statut}`,
      statut === 'NOUVELLE'
        ? 'جديدة'
        : statut === 'ACCEPTEE'
        ? 'مقبولة'
        : statut === 'EN_COURS'
        ? 'جارية'
        : statut === 'REFUSEE'
        ? 'مرفوضة'
        : statut === 'EN_CARENCE'
        ? 'في حالة عجز'
        : statut === 'CLOTUREE'
        ? 'مغلقة'
        : statut,
      statut
    );
  const columns = [
    'ref',
    'num',
    'type',
    'parcours',
    'tel',
    'dateCreation',
    'dateAffectation',
    'statut',
    'actions',
  ];

  const renderHeader = (col) => {
    const labelMap = {
      ref: tf('missions.ref_sinistre', 'مرجع الحادث', 'Réf Sinistre'),
      num: tf('missions.num_mission', 'رقم المهمة', 'N° Mission'),
      type: tf('missions.type_mission', 'نوع المهمة', 'Type mission'),
      parcours: tf('missions.parcours', 'المسار', 'Parcours'),
      tel: tf('missions.tel_assure', 'هاتف المؤمَّن', 'Tel Assuré'),
      dateCreation: tf('missions.date_creation', 'تاريخ الإنشاء', 'Créée le'),
      dateAffectation: tf('missions.date_affectation', 'تاريخ الإسناد', 'Affectée le'),
      statut: tf('missions.statut_mission', 'الحالة', 'État'),
      actions: tf('common.actions', 'إجراءات', 'Actions'),
    };
    return (
      <th key={col} style={{ textAlign: tableAlign }}>
        {labelMap[col] || col}
      </th>
    );
  };

  const renderCell = (col, m, locale) => {
    const s = STATUS_BADGE[m.statut] || { cls: 'badge-gray' };
    switch (col) {
      case 'ref':
        return (
          <td key="ref">
            <strong>{m.referenceSinistre || '—'}</strong>
          </td>
        );
      case 'num':
        return <td key="num">{m.numeroMission || '—'}</td>;
      case 'type':
        return <td key="type">{m.typeMission || m.parcours || '—'}</td>;
      case 'parcours':
        return <td key="parcours">{m.parcours || '—'}</td>;
      case 'tel':
        return <td key="tel">{m.telephoneAssure || '—'}</td>;
      case 'dateCreation':
        return (
          <td key="dateCreation">
            {m.dateCreation
              ? new Date(m.dateCreation).toLocaleDateString(locale)
              : '—'}
          </td>
        );
      case 'dateAffectation':
        return (
          <td key="dateAffectation">
            {m.dateAffectation
              ? new Date(m.dateAffectation).toLocaleDateString(locale)
              : '—'}
          </td>
        );
      case 'statut':
        return (
          <td key="statut">
            <span className={`badge ${s.cls}`}>{statusLabel(m.statut)}</span>
            {m.enCarence && (
              <span
                className="badge badge-orange"
                style={{ marginLeft: 4, gap: 3 }}
              >
                <AlertTriangle size={10} /> {tf('common.carence', 'عجز', 'Carence')}
              </span>
            )}
          </td>
        );
      case 'actions':
        return (
          <td key="actions">
            <button
              className="btn btn-sm btn-outline"
              onClick={() => navigate(`/missions/${m.id}`)}
            >
              {tf('common.view', 'عرض', 'Visualiser')}
            </button>
          </td>
        );
      default:
        return <td key={col}>—</td>;
    }
  };
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBucket, setSelectedBucket] = useState('toutes');
  const [search, setSearch] = useState('');
  const [selectedMission, setSelectedMission] = useState(null);
  const [counts, setCounts] = useState({
    nouvelles: 0,
    non_cloturees: 0,
    refusees: 0,
    en_carence: 0,
    notes: 0,
  });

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
        const list = Array.isArray(r.data.content) ? r.data.content : [];
        setMissions(list);
        setCounts({
          nouvelles: list.filter((m) => m.statut === 'NOUVELLE').length,
          non_cloturees: list.filter(
            (m) => m.statut === 'ACCEPTEE' || m.statut === 'EN_COURS'
          ).length,
          refusees: list.filter((m) => m.statut === 'REFUSEE').length,
          en_carence: list.filter((m) => m.statut === 'EN_CARENCE').length,
          notes: 0,
        });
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
    ? missions.filter((m) => {
        const inBucket =
          selectedBucket === 'toutes' ||
          (selectedBucket === 'nouvelles' && m.statut === 'NOUVELLE') ||
          (selectedBucket === 'non_cloturees' &&
            (m.statut === 'ACCEPTEE' || m.statut === 'EN_COURS')) ||
          (selectedBucket === 'refusees' && m.statut === 'REFUSEE') ||
          (selectedBucket === 'en_carence' && m.statut === 'EN_CARENCE');

        if (!inBucket) return false;

        const matchesSearch =
          !search ||
          m.referenceSinistre?.toLowerCase().includes(search.toLowerCase()) ||
          m.numeroMission?.toLowerCase().includes(search.toLowerCase());

        const matchesDates =
          (!filters.dateCreationDu ||
            (m.dateCreation &&
              new Date(m.dateCreation) >= new Date(filters.dateCreationDu))) &&
          (!filters.dateCreationAu ||
            (m.dateCreation &&
              new Date(m.dateCreation) <= new Date(filters.dateCreationAu)));

        const matchesRef =
          !filters.referenceSinistre ||
          m.referenceSinistre
            ?.toLowerCase()
            .includes(filters.referenceSinistre.toLowerCase());

        const matchesPolice =
          !filters.numeroPolice ||
          m.numeroMission
            ?.toLowerCase()
            .includes(filters.numeroPolice.toLowerCase());

        const matchesParcours =
          !filters.parcours || m.parcours === filters.parcours;

        const matchesStatut = !filters.statut || m.statut === filters.statut;

        return (
          matchesSearch &&
          matchesDates &&
          matchesRef &&
          matchesPolice &&
          matchesParcours &&
          matchesStatut
        );
      })
    : [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{tf('missions.title', 'المهام', 'Missions')}</h1>
          <p>{tf('missions.subtitle', 'إدارة ملفات الخبرة', 'Gestion de vos dossiers d\'expertise')}</p>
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
            placeholder={tf('missions.search', 'بحث...', 'Rechercher...')}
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
          {tf('missions.filters', 'تصفيات', 'Filtres')}
        </button>
        <button className="btn btn-outline" onClick={load} title={tf('common.refresh', 'تحديث', 'Actualiser')}>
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
            <span className="card-title">
              {tf('missions.advanced_filters', 'تصفيات متقدمة', 'Filtres avancés')}
            </span>
            <button className="btn btn-sm btn-outline" onClick={resetFilters}>
              <X size={14} />
              {tf('common.reset', 'إعادة تعيين', 'Réinitialiser')}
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
                {tf('missions.form.date_creation_du', 'تاريخ الإنشاء من', 'Date création Du')}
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
                {tf('missions.form.date_creation_au', 'تاريخ الإنشاء إلى', 'Date création Au')}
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
                {tf('missions.form.reference_sinistre', 'مرجع الحادث', 'Référence Sinistre')}
              </label>
              <input
                type="text"
                className="form-control"
                placeholder={tf('missions.placeholder.reference_sinistre', 'SIN-2026-XXX', 'SIN-2026-XXX')}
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
                {tf('missions.form.numero_police', 'رقم الوثيقة / المهمة', 'N° de Police / Mission')}
              </label>
              <input
                type="text"
                className="form-control"
                placeholder={tf('missions.placeholder.numero_police', 'MIS-XXXXXX', 'MIS-XXXXXX')}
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
                {tf('missions.form.parcours', 'المسار', 'Parcours')}
              </label>
              <select
                className="form-control"
                value={filters.parcours}
                onChange={(e) => handleFilterChange('parcours', e.target.value)}
                style={{ fontSize: 13 }}
              >
                <option value="">
                  {tf('missions.all_parcours', 'كل المسارات', 'Tous les parcours')}
                </option>
                <option value="COMPLET">
                  {tf('parcours.COMPLET', 'كامل', 'Complet')}
                </option>
                <option value="SIMPLIFIE">
                  {tf('parcours.SIMPLIFIE', 'مبسّط', 'Simplifié')}
                </option>
                <option value="HONORAIRE">
                  {tf('parcours.HONORAIRE', 'أتعاب', 'Honoraire')}
                </option>
              </select>
            </div>

            {/* Etat de la Mission */}
            <div>
              <label
                className="form-label"
                style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}
              >
                {tf('missions.form.etat', 'حالة المهمة', 'État de la mission')}
              </label>
              <select
                className="form-control"
                value={filters.statut}
                onChange={(e) => handleFilterChange('statut', e.target.value)}
                style={{ fontSize: 13 }}
              >
                <option value="">
                  {tf('missions.tous_etats', 'كل الحالات', 'Tous les états')}
                </option>
                <option value="NOUVELLE">
                  {statusLabel('NOUVELLE')}
                </option>
                <option value="ACCEPTEE">
                  {statusLabel('ACCEPTEE')}
                </option>
                <option value="EN_COURS">
                  {statusLabel('EN_COURS')}
                </option>
                <option value="EN_CARENCE">
                  {statusLabel('EN_CARENCE')}
                </option>
                <option value="REFUSEE">
                  {statusLabel('REFUSEE')}
                </option>
                <option value="CLOTUREE">
                  {statusLabel('CLOTUREE')}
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
              <p>{tf('missions.no_missions', 'لا توجد مهام', 'Aucune mission')}</p>
            </div>
          ) : (
            <>
              <table dir={tableDir} style={{ textAlign: tableAlign }}>
                <thead>
                  <tr>{columns.map(renderHeader)}</tr>
                </thead>
                <tbody>
                  {filtered.map((m) => {
                    const locale = langIsAr ? 'ar' : 'fr-FR';
                    return (
                      <tr key={m.id}>
                        {columns.map((c) => renderCell(c, m, locale))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mission Detail Section */}
              {selectedMission && (
                <div
                  className="mission-detail-panel animate-fade-in"
                  style={{
                    marginTop: 24,
                    padding: '24px',
                    borderTop: '3px solid var(--primary)',
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '0 0 12px 12px',
                    boxShadow: '0 -4px 20px rgba(0,0,0,0.05)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 20,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        color: 'var(--primary)',
                        fontSize: 18,
                      }}
                    >
                      {t('missions.detail_mission') || 'Détail de la mission'} :{' '}
                      {selectedMission.numeroMission}
                    </h3>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button
                        className="btn btn-primary"
                        onClick={() =>
                          navigate(`/missions/${selectedMission.id}`)
                        }
                      >
                        {t('missions.open_full') || 'Ouvrir la mission'}{' '}
                        <ArrowRight size={16} />
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => setSelectedMission(null)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(250px, 1fr))',
                      gap: 24,
                    }}
                  >
                    {/* Colonne 1 : Infos Sinistre */}
                    <div className="detail-group">
                      <h4
                        style={{
                          fontSize: 14,
                          textTransform: 'uppercase',
                          color: 'var(--text-muted)',
                          marginBottom: 12,
                          borderBottom: '1px solid var(--border-color)',
                          paddingBottom: 4,
                        }}
                      >
                        Informations Sinistre
                      </h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <DetailItem
                          label="Référence Sinistre"
                          value={selectedMission.referenceSinistre}
                        />
                        <DetailItem
                          label="Date du Sinistre"
                          value={
                            selectedMission.sinistre?.dateSinistre
                              ? new Date(
                                  selectedMission.sinistre.dateSinistre
                                ).toLocaleDateString('fr-FR')
                              : '—'
                          }
                        />
                        <DetailItem
                          label="Assuré"
                          value={selectedMission.nomAssure}
                          subValue={selectedMission.telephoneAssure}
                        />
                      </div>
                    </div>

                    {/* Colonne 2 : Infos Véhicule */}
                    <div className="detail-group">
                      <h4
                        style={{
                          fontSize: 14,
                          textTransform: 'uppercase',
                          color: 'var(--text-muted)',
                          marginBottom: 12,
                          borderBottom: '1px solid var(--border-color)',
                          paddingBottom: 4,
                        }}
                      >
                        Véhicule
                      </h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <DetailItem
                          label="Marque & Modèle"
                          value={`${selectedMission.marqueVehicule || ''} ${selectedMission.modeleVehicule || ''}`}
                        />
                        <DetailItem
                          label="Immatriculation"
                          value={selectedMission.immatriculation}
                        />
                        <DetailItem
                          label="Année"
                          value={selectedMission.anneeVehicule}
                        />
                      </div>
                    </div>

                    {/* Colonne 3 : Statut & Parcours */}
                    <div className="detail-group">
                      <h4
                        style={{
                          fontSize: 14,
                          textTransform: 'uppercase',
                          color: 'var(--text-muted)',
                          marginBottom: 12,
                          borderBottom: '1px solid var(--border-color)',
                          paddingBottom: 4,
                        }}
                      >
                        Statut & Workflow
                      </h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <DetailItem
                          label="Parcours"
                          value={
                            <span className="badge badge-purple">
                              {t(`parcours.${selectedMission.parcours}`) ||
                                selectedMission.parcours}
                            </span>
                          }
                        />
                        <DetailItem
                          label="Type de Mission"
                          value={selectedMission.typeMission}
                        />
                        <DetailItem
                          label="Statut Actuel"
                          value={
                            <div style={{ display: 'flex', gap: 4 }}>
                              <span
                                className={`badge ${STATUS_BADGE[selectedMission.statut]?.cls || 'badge-gray'}`}
                              >
                                {t(`statuts.${selectedMission.statut}`) ||
                                  selectedMission.statut}
                              </span>
                              {selectedMission.enCarence && (
                                <span className="badge badge-orange">
                                  <AlertTriangle size={10} />{' '}
                                  {t('common.carence')}
                                </span>
                              )}
                            </div>
                          }
                        />
                        <DetailItem
                          label="Date de Création"
                          value={new Date(
                            selectedMission.dateCreation
                          ).toLocaleString('fr-FR')}
                        />
                      </div>
                    </div>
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
