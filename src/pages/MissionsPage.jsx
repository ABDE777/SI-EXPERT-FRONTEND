import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { missionsAPI } from '../api';
import { Search, RefreshCw, Inbox, AlertTriangle, ArrowRight } from 'lucide-react';

const STATUS_BADGE = {
  NOUVELLE:   { cls: 'badge-blue' },
  ACCEPTEE:   { cls: 'badge-green' },
  REFUSEE:    { cls: 'badge-red' },
  EN_COURS:   { cls: 'badge-purple' },
  EN_CARENCE: { cls: 'badge-orange' },
  CLOTUREE:   { cls: 'badge-gray' },
};

export default function MissionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statutFilter, setStatutFilter] = useState(searchParams.get('statut') || '');
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    missionsAPI.getMissions(statutFilter || undefined)
      .then(r => setMissions(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statutFilter]);

  const filtered = missions.filter(m =>
    !search ||
    m.referenceSinistre?.toLowerCase().includes(search.toLowerCase()) ||
    m.nomAssure?.toLowerCase().includes(search.toLowerCase())
  );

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
          <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            id="search-missions"
            type="text"
            className="form-control"
            placeholder={t('missions.search')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 32 }}
          />
        </div>
        <select
          id="filter-statut"
          className="form-control"
          style={{ maxWidth: 200 }}
          value={statutFilter}
          onChange={e => {
            setStatutFilter(e.target.value);
            setSearchParams(e.target.value ? { statut: e.target.value } : {});
          }}
        >
          <option value="">{t('missions.all')}</option>
          <option value="NOUVELLE">{t('statuts.NOUVELLE')}</option>
          <option value="ACCEPTEE">{t('statuts.ACCEPTEE')}</option>
          <option value="EN_COURS">{t('statuts.EN_COURS')}</option>
          <option value="EN_CARENCE">{t('statuts.EN_CARENCE')}</option>
          <option value="REFUSEE">{t('statuts.REFUSEE')}</option>
          <option value="CLOTUREE">{t('statuts.CLOTUREE')}</option>
        </select>
        <button className="btn btn-outline" onClick={load} title="Actualiser">
          <RefreshCw size={15} />
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 60, textAlign: 'center' }}><span className="loading-spin dark" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Inbox size={40} strokeWidth={1} /></div>
              <p>{t('missions.no_missions')}</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>{t('missions.ref')}</th>
                  <th>{t('missions.assure')}</th>
                  <th>{t('missions.vehicule')}</th>
                  <th>{t('missions.type')}</th>
                  <th>{t('missions.date')}</th>
                  <th>{t('missions.statut')}</th>
                  <th>{t('missions.photos')}</th>
                  <th>{t('missions.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(m => {
                  const s = STATUS_BADGE[m.statut] || { cls: 'badge-gray' };
                  const date = m.dateCreation ? new Date(m.dateCreation).toLocaleDateString('fr-FR') : '—';
                  return (
                    <tr key={m.id}>
                      <td><strong>{m.referenceSinistre}</strong><br /><span className="text-muted text-sm">{m.numeroMission}</span></td>
                      <td>{m.nomAssure}<br /><span className="text-muted text-sm">{m.telephoneAssure}</span></td>
                      <td>{m.marqueVehicule} {m.modeleVehicule}<br /><span className="text-muted text-sm">{m.immatriculation}</span></td>
                      <td><span className="badge badge-purple" style={{ fontSize: 10 }}>{m.typeMission?.replace(/_/g, ' ')}</span></td>
                      <td>{date}</td>
                      <td>
                        <span className={`badge ${s.cls}`}>{t(`statuts.${m.statut}`) || m.statut}</span>
                        {m.enCarence && (
                          <span className="badge badge-orange" style={{ marginLeft: 4, gap: 3 }}>
                            <AlertTriangle size={10} /> {t('common.carence')}
                          </span>
                        )}
                      </td>
                      <td>{m.nbPhotos ?? '—'}</td>
                      <td>
                        <button className="btn btn-sm btn-primary" onClick={() => navigate(`/missions/${m.id}`)}>
                          {t('missions.open')} <ArrowRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
