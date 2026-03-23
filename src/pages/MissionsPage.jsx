import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { missionsAPI, usersAPI } from '../api';
import {
  Search,
  RefreshCw,
  Inbox,
  AlertTriangle,
  ArrowRight,
  X,
  User,
  Shield,
  Tag,
  PlusCircle,
  UserPlus,
  Check,
  Bell,
  XCircle,
} from 'lucide-react';
import { showError, showSuccess } from '../components/Notification';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/authSlice';

const STATUS_BADGE = {
  NOUVELLE: { cls: 'badge-blue' },
  ACCEPTEE: { cls: 'badge-green' },
  REFUSEE: { cls: 'badge-red' },
  EN_COURS: { cls: 'badge-purple' },
  EN_CARENCE: { cls: 'badge-orange' },
  CLOTUREE: { cls: 'badge-gray' },
  ANNULEE: { cls: 'badge-red' },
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
  const user = useSelector(selectUser);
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
      statut === 'NOUVELLE' ? 'جديدة' :
      statut === 'ACCEPTEE' ? 'مقبولة' :
      statut === 'EN_COURS' ? 'جارية' :
      statut === 'REFUSEE' ? 'مرفوضة' :
      statut === 'EN_CARENCE' ? 'في حالة عجز' :
      statut === 'CLOTUREE' ? 'مغلقة' : statut,
      statut === 'NOUVELLE' ? 'Nouvelle' :
      statut === 'ACCEPTEE' ? 'Acceptée' :
      statut === 'EN_COURS' ? 'En cours' :
      statut === 'REFUSEE' ? 'Refusée' :
      statut === 'EN_CARENCE' ? 'En carence' :
      statut === 'ANNULEE' ? 'Annulée' :
      statut === 'CLOTUREE' ? 'Clôturée' : statut
    );

  // Helper for consistent role extraction
  const getRole = () => {
    const role = user?.role || (Array.isArray(user?.roles) ? user.roles[0] : '') || '';
    return role.toString().toLowerCase().replace('role_', '');
  };

  // Check if user can assign missions (only gestionnaire)
  const canAssignMission = (mission) => {
    return ['gestionnaire'].includes(getRole());
  };

  const canRelancerMission = (mission) => {
    return ['gestionnaire', 'admin'].includes(getRole());
  };

  const canAnnulerMission = (mission) => {
    return ['admin'].includes(getRole());
  };

  const canCreateMission = ['gestionnaire', 'admin'].includes(getRole());

  const columns = [
    'ref',
    'immatriculation',
    'dateSinistre',
    'dateCreation',
    'dateAffectation',
    'parcours',
    'statut',
    'actions', // Always show actions column, will filter in renderCell
  ];

  const renderHeader = (col) => {
    const labelMap = {
      select: '',
      ref: tf('missions.ref_sinistre', 'مرجع الحادث', 'Réf Sinistre'),
      immatriculation: tf('missions.immatriculation', 'الترقيم', 'Immatriculation'),
      num: tf('missions.num_mission', 'رقم المهمة', 'N° Mission'),
      type: tf('missions.type_mission', 'نوع المهمة', 'Type mission'),
      parcours: tf('missions.parcours', 'المسار', 'Parcours'),
      tel: tf('missions.tel_assure', 'هاتف المؤمَّن', 'Tel Assuré'),
      dateSinistre: tf('missions.date_sinistre', 'تاريخ الحادث', 'Date sinistre'),
      dateCreation: tf('missions.date_creation', 'تاريخ الإنشاء', 'Créée le'),
      dateAffectation: tf('missions.date_affectation', 'تاريخ الإسناد', 'Affectée le'),
      statut: tf('missions.statut_mission', 'الحالة', 'État'),
      actions: tf('missions.actions', 'إجراءات', 'Actions'),
    };
    return (
      <th key={col} style={{ textAlign: tableAlign }}>
        {labelMap[col] || col}
      </th>
    );
  };

  const detailTextAlign = langIsAr ? 'right' : 'left';
  const detailDir = langIsAr ? 'rtl' : 'ltr';

  const renderCell = (col, m, locale) => {
    const s = STATUS_BADGE[m.statut] || { cls: 'badge-gray' };
    const fmtDateTime = (d) =>
      d ? new Date(d).toLocaleString(locale) : '—';
    switch (col) {
      case 'ref':
        return (
          <td key="ref">
            <strong>{m.sinistre?.referenceSinistre || m.referenceSinistre || '—'}</strong>
          </td>
        );
      case 'immatriculation':
        return <td key="immatriculation">{m.sinistre?.immatriculation || m.immatriculation || '—'}</td>;
      case 'dateSinistre':
        return (
          <td key="dateSinistre">
            {m.dateSinistre ||
            m.date_sinistre ||
            m.sinistre?.dateSinistre ||
            m.sinistre?.date_sinistre
              ? new Date(
                  m.dateSinistre ||
                    m.date_sinistre ||
                    m.sinistre?.dateSinistre ||
                    m.sinistre?.date_sinistre
                ).toLocaleDateString(locale)
              : '—'}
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
            {m.dateCreation || m.date_creation
              ? new Date(m.dateCreation || m.date_creation).toLocaleDateString(locale)
              : '—'}
          </td>
        );
      case 'dateAffectation':
        return (
          <td key="dateAffectation">
            {m.dateAffectation || m.date_affectation
              ? new Date(m.dateAffectation || m.date_affectation).toLocaleDateString(locale)
              : '—'}
          </td>
        );
      case 'statut':
        return (
          <td key="statut">
            <span className={`badge ${s.cls}`}>{statusLabel(m.statut)}</span>
            {m.enCarence && m.statut !== 'EN_CARENCE' && (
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
          <td key="actions" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }} onClick={e => e.stopPropagation()}>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => setSelectedMission(m)}
                title={tf('missions.detail_mission', 'تفاصيل المهمة', 'Détail de la mission')}
              >
                <ArrowRight size={14} />
              </button>
              {canAssignMission(m) && (
                <button
                  className={`btn btn-sm ${(m.expertId || m.expert_id) ? 'btn-outline-primary' : 'btn-success'}`}
                  onClick={() => handleAssignMission(m)}
                  title={(m.expertId || m.expert_id) ? tf('missions.reassigner', 'إعادة تعيين', 'Réaffecter') : tf('missions.assigner', 'تعيين', 'Assigner')}
                >
                  <UserPlus size={14} />
                </button>
              )}
              {canRelancerMission(m) && m.expertId && m.statut !== 'CLOTUREE' && m.statut !== 'ANNULEE' && (
                 <button
                   className="btn btn-sm btn-outline-warning"
                   onClick={() => handleRelancer(m.id)}
                   title={tf('missions.relancer', 'تذكير الخبير', 'Relancer l\'expert')}
                   style={{ color: '#f59e0b', borderColor: '#f59e0b' }}
                 >
                   <Bell size={14} />
                 </button>
              )}
              {canAnnulerMission(m) && m.statut !== 'CLOTUREE' && m.statut !== 'ANNULEE' && (
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleAnnuler(m.id)}
                  title={tf('missions.annuler', 'إلغاء المهمة', 'Annuler la mission')}
                  style={{ color: '#ef4444', borderColor: '#ef4444' }}
                >
                  <XCircle size={14} />
                </button>
              )}
            </div>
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

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [experts, setExperts] = useState([]);
  const [selectedExpert, setSelectedExpert] = useState('');
  const [assigningMission, setAssigningMission] = useState(null);
  const [assignMotif, setAssignMotif] = useState('');

  // Advanced search filters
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
      page: 0,
      size: 200,
    };

    missionsAPI
      .rechercher(apiParams)
      .then((r) => {
        // Handle ApiResponse structure: { success: true, data: { content: [...], ... } }
        const pageData = r.data?.content || r.content || (Array.isArray(r.data) ? r.data : []);
        const list = Array.isArray(pageData) ? pageData : [];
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
        showError(err.response?.data?.message || 'Erreur lors du chargement des missions');
        setMissions([]);
      })
      .finally(() => setLoading(false));
  };

  // Load experts for assignment
  const loadExperts = async () => {
    try {
      const response = await usersAPI.getExperts();
      setExperts(response.data || []);
    } catch (err) {
      console.error('Error loading experts:', err);
      showError('Erreur lors du chargement des experts');
    }
  };

  // Handle mission assignment
  const handleAssignMission = (mission) => {
    setAssigningMission(mission);
    setSelectedExpert('');
    setAssignMotif('');
    setShowAssignModal(true);
    loadExperts();
  };

  // Confirm assignment
  const confirmAssignment = async () => {
    if (!selectedExpert || !assigningMission) return;
    const isReassign = !!(assigningMission.expertId || assigningMission.expert_id);
    
    if (isReassign && !assignMotif.trim()) {
      showError('Le motif est requis pour une réaffectation.');
      return;
    }

    try {
      if (isReassign) {
        await missionsAPI.reassign(assigningMission.id, { expertId: selectedExpert, motif: assignMotif });
        showSuccess('Mission réaffectée avec succès');
      } else {
        await missionsAPI.affecter(assigningMission.id, selectedExpert);
        showSuccess('Mission assignée avec succès');
      }
      setShowAssignModal(false);
      setSelectedExpert('');
      setAssignMotif('');
      setAssigningMission(null);
      load(); // Reload missions to show updated assignment
    } catch (err) {
      console.error('Assignment error:', err);
      showError(isReassign ? 'Erreur lors de la réaffectation de la mission' : 'Erreur lors de l\'assignation de la mission');
    }
  };

  useEffect(() => {
    load();
  }, [filters]); // Reload missions when filters change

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
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Update URL parameters
    const newParams = new URLSearchParams();
    if (newFilters.dateCreationDu) newParams.set('dateDu', newFilters.dateCreationDu);
    if (newFilters.dateCreationAu) newParams.set('dateAu', newFilters.dateCreationAu);
    if (newFilters.referenceSinistre) newParams.set('reference', newFilters.referenceSinistre);
    if (newFilters.numeroPolice) newParams.set('police', newFilters.numeroPolice);
    if (newFilters.parcours) newParams.set('parcours', newFilters.parcours);
    if (newFilters.statut) newParams.set('statut', newFilters.statut);
    
    setSearchParams(newParams);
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

  const handleRelancer = (id) => {
    missionsAPI
      .relancer(id)
      .then((res) => {
        showSuccess(res.message || 'Relance envoyée avec succès');
      })
      .catch((err) => showError('Erreur lors de la relance'));
  };

  const handleAnnuler = (id) => {
    if (!window.confirm(tf('missions.confirm_annuler', 'هل أنت متأكد من إلغاء هذه المهمة؟', 'Voulez-vous vraiment annuler cette mission ?')))
      return;
    missionsAPI
      .annuler(id)
      .then(() => {
        showSuccess('Mission annulée avec succès');
        load();
        if (selectedMission?.id === id) setSelectedMission(null);
      })
      .catch((err) => showError('Erreur lors de l\'annulation'));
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
          m.sinistre?.referenceSinistre?.toLowerCase().includes(search.toLowerCase()) ||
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
            .includes(filters.referenceSinistre.toLowerCase()) ||
          m.sinistre?.referenceSinistre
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
        {canCreateMission && (
          <button className="btn btn-primary" onClick={() => navigate('/missions/new')}>
            <PlusCircle size={16} />
            {tf('missions.add_btn', 'إضافة مهمة', 'Ajouter une mission')}
          </button>
        )}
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
        <button className="btn btn-outline" onClick={load} title={tf('common.refresh', 'تحديث', 'Actualiser')}>
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Advanced Filters Panel */}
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
                      <tr 
                        key={m.id}
                        onClick={() => setSelectedMission(m)}
                        style={{ cursor: 'pointer' }}
                        className="hover-row"
                        title={tf('missions.detail_mission', 'انقر لعرض التفاصيل', 'Cliquer pour voir les détails')}
                      >
                        {columns.map((c) => renderCell(c, m, locale))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mission Detail Modal */}
              {selectedMission && (
                <div 
                  className="modal-overlay" 
                  onClick={() => setSelectedMission(null)}
                  style={{ padding: 16 }}
                >
                  <div
                    className="modal animate-fade-in"
                    onClick={e => e.stopPropagation()}
                    style={{
                      maxWidth: 950,
                      width: '100%',
                      maxHeight: '90vh',
                      display: 'flex',
                      flexDirection: 'column',
                      padding: 0,
                      overflow: 'hidden',
                      direction: detailDir,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 16,
                        padding: '20px 24px',
                        borderBottom: '1px solid var(--border-color)',
                        flexShrink: 0,
                        backgroundColor: 'var(--card-bg)',
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          color: 'var(--primary)',
                          fontSize: 18,
                        }}
                      >
                        {tf('missions.detail_mission', 'تفاصيل المهمة', 'Détail de la mission')} :{' '}
                        {selectedMission.numeroMission}
                      </h3>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          className="btn btn-primary"
                          onClick={() =>
                            navigate(`/missions/${selectedMission.id}`)
                          }
                        >
                          {tf('missions.open_full', 'فتح المهمة', 'Ouvrir la mission')}{' '}
                          <ArrowRight size={16} />
                        </button>
                        {canAssignMission(selectedMission) && (
                          <button
                            className="btn btn-success"
                            onClick={() => handleAssignMission(selectedMission)}
                            title="Assigner cette mission à un expert"
                          >
                            <UserPlus size={16} />
                            {' '}
                            {tf('missions.assign', 'تعيين', 'Assigner')}
                          </button>
                        )}
                        {canAssignMission(selectedMission) && selectedMission.expertId && selectedMission.statut !== 'CLOTUREE' && selectedMission.statut !== 'ANNULEE' && (
                          <button
                            className="btn btn-warning"
                            onClick={() => handleRelancer(selectedMission.id)}
                            title={tf('missions.relancer', 'تذكير الخبير', 'Relancer l\'expert')}
                            style={{ backgroundColor: '#f59e0b', borderColor: '#f59e0b', color: 'white' }}
                          >
                            <Bell size={16} />
                            {' '}
                            {tf('missions.relancer_short', 'تذكير', 'Relancer')}
                          </button>
                        )}
                        {canAssignMission(selectedMission) && selectedMission.statut !== 'CLOTUREE' && selectedMission.statut !== 'ANNULEE' && (
                          <button
                            className="btn btn-danger"
                            onClick={() => handleAnnuler(selectedMission.id)}
                            title={tf('missions.annuler', 'إلغاء المهمة', 'Annuler la mission')}
                          >
                            <XCircle size={16} />
                            {' '}
                            {tf('missions.annuler_short', 'إلغاء', 'Annuler')}
                          </button>
                        )}
                        <button
                          className="btn btn-outline btn-icon"
                          onClick={() => setSelectedMission(null)}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: '24px',
                        textAlign: detailTextAlign,
                      }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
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
                          {tf('missions.detail.sinistre', 'معلومات الحادث', 'Informations Sinistre')}
                        </h4>
                        <div style={{ display: 'grid', gap: 12 }}>
                          <DetailItem
                            label={tf('missions.num_mission', 'رقم المهمة', 'N° Mission')}
                            value={selectedMission.numeroMission}
                          />
                          <DetailItem
                            label={tf('missions.ref_sinistre', 'مرجع الحادث', 'Référence Sinistre')}
                            value={selectedMission.sinistre?.referenceSinistre || selectedMission.referenceSinistre}
                          />
                          <DetailItem
                            label={tf('missions.date_sinistre', 'تاريخ الحادث', 'Date du sinistre')}
                            value={
                              selectedMission.dateSinistre ||
                              selectedMission.date_sinistre ||
                              selectedMission.sinistre?.dateSinistre ||
                              selectedMission.sinistre?.date_sinistre
                                ? new Date(
                                    selectedMission.dateSinistre ||
                                      selectedMission.date_sinistre ||
                                      selectedMission.sinistre?.dateSinistre ||
                                      selectedMission.sinistre?.date_sinistre
                                  ).toLocaleDateString(langIsAr ? 'ar' : 'fr-FR')
                                : '—'
                            }
                          />
                          <DetailItem
                            label={tf('missions.assure', 'المؤمَّن', 'Assuré')}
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
                          {tf('missions.detail.vehicle', 'المركبة', 'Véhicule')}
                        </h4>
                        <div style={{ display: 'grid', gap: 12 }}>
                          <DetailItem
                            label={tf('missions.detail.marque_modele', 'الطراز والماركة', 'Marque & Modèle')}
                            value={`${selectedMission.marqueVehicule || ''} ${selectedMission.modeleVehicule || ''}`}
                          />
                          <DetailItem
                            label={tf('missions.immatriculation', 'الترقيم', 'Immatriculation')}
                            value={selectedMission.immatriculation}
                          />
                        <DetailItem/>
                        <DetailItem
                          label={tf('missions.detail.annee', 'السنة', 'Année')}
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
                        {tf('missions.detail.status_workflow', 'الحالة ومسار العمل', 'Statut & Workflow')}
                      </h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <DetailItem
                          label={tf('missions.parcours', 'المسار', 'Parcours')}
                          value={
                            <span className="badge badge-purple">
                              {tf(`parcours.${selectedMission.parcours}`,
                                { 'COMPLET': 'كامل', 'SIMPLIFIE': 'مبسّط', 'HONORAIRE': 'أتعاب' }[selectedMission.parcours] || selectedMission.parcours,
                                { 'COMPLET': 'Complet', 'SIMPLIFIE': 'Simplifié', 'HONORAIRE': 'Honoraire' }[selectedMission.parcours] || selectedMission.parcours
                              )}
                            </span>
                          }
                        />
                        <DetailItem
                          label={tf('missions.type_mission', 'نوع المهمة', 'Type de mission')}
                          value={selectedMission.typeMission || '—'}
                        />
                        <DetailItem
                          label={tf('missions.detail.statut_actuel', 'الحالة الحالية', 'Statut actuel')}
                          value={
                            <div style={{ display: 'flex', gap: 4 }}>
                              <span
                                className={`badge ${STATUS_BADGE[selectedMission.statut]?.cls || 'badge-gray'}`}
                              >
                                {statusLabel(selectedMission.statut)}
                              </span>
                              {selectedMission.enCarence && selectedMission.statut !== 'EN_CARENCE' && (
                                <span className="badge badge-orange">
                                  <AlertTriangle size={10} />{' '}
                                  {tf('common.carence', 'عجز', 'Carence')}
                                </span>
                              )}
                            </div>
                          }
                        />
                        <DetailItem
                          label={tf('missions.detail.signalee', 'مُبلَّغ عنها', 'Signalée')}
                          value={selectedMission.signalee ? tf('common.yes', 'نعم', 'Oui') : tf('common.no', 'لا', 'Non')}
                        />
                        <DetailItem
                          label={tf('missions.detail.en_carence', 'في حالة عجز', 'En carence')}
                          value={selectedMission.enCarence ? tf('common.yes', 'نعم', 'Oui') : tf('common.no', 'لا', 'Non')}
                        />
                        <DetailItem
                          label={tf('missions.date_creation', 'تاريخ الإنشاء', 'Date de création')}
                          value={
                            selectedMission.dateCreation || selectedMission.date_creation
                              ? new Date(selectedMission.dateCreation || selectedMission.date_creation).toLocaleString(langIsAr ? 'ar' : 'fr-FR')
                              : '—'
                          }
                        />
                        <DetailItem
                          label={tf('missions.date_affectation', 'تاريخ الإسناد', "Date d'affectation")}
                          value={
                            selectedMission.dateAffectation || selectedMission.date_affectation
                              ? new Date(selectedMission.dateAffectation || selectedMission.date_affectation).toLocaleString(langIsAr ? 'ar' : 'fr-FR')
                              : '—'
                          }
                        />
                        <DetailItem
                          label={tf('missions.detail.date_acceptation', 'تاريخ القبول', "Date d'acceptation")}
                          value={
                            selectedMission.dateAcceptation || selectedMission.date_acceptation
                              ? new Date(selectedMission.dateAcceptation || selectedMission.date_acceptation).toLocaleString(langIsAr ? 'ar' : 'fr-FR')
                              : '—'
                          }
                        />
                        <DetailItem
                          label={tf('missions.detail.date_cloture', 'تاريخ الإقفال', 'Date de clôture')}
                          value={
                            selectedMission.dateCloture || selectedMission.date_cloture
                              ? new Date(selectedMission.dateCloture || selectedMission.date_cloture).toLocaleString(langIsAr ? 'ar' : 'fr-FR')
                              : '—'
                          }
                        />
                        <DetailItem
                          label={tf('missions.detail.updated_at', 'آخر تعديل', 'Dernière mise à jour')}
                          value={
                            selectedMission.updatedAt || selectedMission.updated_at
                              ? new Date(selectedMission.updatedAt || selectedMission.updated_at).toLocaleString(langIsAr ? 'ar' : 'fr-FR')
                              : '—'
                          }
                        />
                      </div>
                    </div>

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
                        {tf('missions.detail.links', 'معرّفات الربط', 'Liens techniques')}
                      </h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <DetailItem
                          label={tf('missions.detail.expert_id', 'معرّف الخبير', 'Expert ID')}
                          value={selectedMission.expertId || selectedMission.expert_id}
                        />
                        <DetailItem
                          label={tf('missions.detail.garage_id', 'معرّف المرآب', 'Garage ID')}
                          value={selectedMission.garageId || selectedMission.garage_id}
                        />
                        <DetailItem
                          label={tf('missions.detail.sinistre_id', 'معرّف الحادث', 'Sinistre ID')}
                          value={selectedMission.sinistreId || selectedMission.sinistre_id}
                        />
                      </div>
                    </div>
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
                        {tf('missions.detail.motifs', 'الدوافع والملاحظات', 'Motifs & remarques')}
                      </h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <DetailItem
                          label={tf('missions.detail.motif_refus', 'سبب الرفض', 'Motif de refus')}
                          value={selectedMission.motifRefus || '—'}
                        />
                        <DetailItem
                          label={tf('missions.type_mission', 'نوع المهمة', 'Type mission')}
                          value={selectedMission.typeMission || '—'}
                        />
                        <DetailItem
                          label={tf('missions.parcours', 'المسار', 'Parcours')}
                          value={selectedMission.parcours || '—'}
                        />
                      </div>
                    </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Assignment Modal */}
      {showAssignModal && assigningMission && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            className="card"
            style={{
              width: '90%',
              maxWidth: 500,
              maxHeight: '80vh',
              overflow: 'auto',
            }}
          >
            <div className="card-header">
              <h3>
                {(assigningMission?.expertId || assigningMission?.expert_id) ? 
                  tf('missions.reassign_title', 'إعادة تعيين خبير', 'Réaffecter un expert') : 
                  tf('missions.assign_title', 'تعيين خبير', 'Assigner un expert')
                }
              </h3>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedExpert('');
                  setAssigningMission(null);
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div className="card-body">
              <div style={{ marginBottom: 16 }}>
                <p>
                  <strong>
                    {tf('missions.assign_mission', 'مهمة', 'Mission')}:{' '}
                    {assigningMission.numeroMission || assigningMission.referenceSinistre}
                  </strong>
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                  {assigningMission.nomAssure} - {assigningMission.immatriculation}
                </p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 8,
                    fontWeight: 500,
                  }}
                >
                  {tf('missions.select_expert', 'اختر الخبير', 'Sélectionner un expert')}:
                </label>
                <select
                  className="form-control"
                  value={selectedExpert}
                  onChange={(e) => setSelectedExpert(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="">
                    {tf('missions.choose_expert', 'اختر خبير...', 'Choisir un expert...')}
                  </option>
                  {experts.map((expert) => (
                    <option key={expert.id} value={expert.id}>
                      {expert.nom} {expert.prenom} ({expert.email})
                    </option>
                  ))}
                </select>
              </div>

              { (assigningMission?.expertId || assigningMission?.expert_id) ? (
              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: 8,
                    fontWeight: 500,
                  }}
                >
                  {tf('missions.reassign_motif', 'سبب التغيير', 'Motif de réaffectation (obligatoire)')} *:
                </label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={assignMotif}
                  onChange={(e) => setAssignMotif(e.target.value)}
                  style={{ width: '100%', resize: 'vertical' }}
                  placeholder="Ex: Refus de l'expert, retard important, expert indisponible..."
                />
              </div>
              ) : null }

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedExpert('');
                    setAssigningMission(null);
                  }}
                >
                  {tf('common.cancel', 'إلغاء', 'Annuler')}
                </button>
                <button
                  className="btn btn-primary"
                  onClick={confirmAssignment}
                  disabled={!selectedExpert || ((assigningMission?.expertId || assigningMission?.expert_id) && !assignMotif.trim())}
                >
                  <Check size={16} style={{ marginRight: 8 }} />
                  {(assigningMission?.expertId || assigningMission?.expert_id) ? 
                    tf('missions.confirm_reassign', 'تأكيد إعادة التعيين', 'Confirmer la réaffectation') : 
                    tf('missions.confirm_assign', 'تأكيد التعيين', 'Confirmer l\'assignation')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
