import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { missionsAPI } from '../api';
import { Inbox, Settings, AlertTriangle, Ban, Receipt, ClipboardList } from 'lucide-react';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [corbeilles, setCorbeilles] = useState({ nouvelles: 0, nonCloturees: 0, refusees: 0, enCarence: 0 });
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      missionsAPI.getCorbeilles(),
      missionsAPI.getMissions('NOUVELLE'),
    ]).then(([c, m]) => {
      setCorbeilles(c.data);
      setMissions(m.data.slice(0, 5));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const STATUS_BADGE = {
    NOUVELLE:   { label: t('statuts.NOUVELLE'),   cls: 'badge-blue' },
    ACCEPTEE:   { label: t('statuts.ACCEPTEE'),   cls: 'badge-green' },
    REFUSEE:    { label: t('statuts.REFUSEE'),    cls: 'badge-red' },
    EN_COURS:   { label: t('statuts.EN_COURS'),   cls: 'badge-purple' },
    CLOTUREE:   { label: t('statuts.CLOTUREE'),   cls: 'badge-gray' },
    EN_CARENCE: { label: t('statuts.EN_CARENCE'), cls: 'badge-orange' },
  };

  const cards = [
    { label: t('dashboard.new_missions'),     value: corbeilles.nouvelles,    Icon: Inbox,         cls: 'blue',   stat: 'NOUVELLE' },
    { label: t('dashboard.non_cloturees'),    value: corbeilles.nonCloturees, Icon: Settings,      cls: 'green',  stat: 'EN_COURS' },
    { label: t('dashboard.en_carence'),       value: corbeilles.enCarence,    Icon: AlertTriangle, cls: 'orange', stat: null },
    { label: t('dashboard.refusees'),         value: corbeilles.refusees,     Icon: Ban,           cls: 'red',    stat: 'REFUSEE' },
    { label: t('dashboard.notes_honoraires'), value: '—',                     Icon: Receipt,       cls: 'purple', stat: null },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{t('dashboard.title')}</h1>
          <p>{t('dashboard.subtitle')}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/missions')}>
          <ClipboardList size={16} />
          {t('dashboard.all_missions')}
        </button>
      </div>

      <div className="stats-grid">
        {cards.map(c => (
          <div
            key={c.label}
            className={`stat-card ${c.cls}`}
            onClick={() => c.stat && navigate(`/missions?statut=${c.stat}`)}
            style={{ cursor: c.stat ? 'pointer' : 'default' }}
          >
            <div className="stat-icon"><c.Icon size={22} strokeWidth={1.5} /></div>
            <div className="stat-value">{loading ? '—' : c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">{t('dashboard.new_missions_table')}</span>
          <button className="btn btn-sm btn-outline" onClick={() => navigate('/missions?statut=NOUVELLE')}>
            {t('dashboard.see_all')}
          </button>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}><span className="loading-spin dark" /></div>
          ) : missions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Inbox size={40} strokeWidth={1} /></div>
              <p>{t('dashboard.no_missions')}</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Réf.</th>
                  <th>Assuré</th>
                  <th>Véhicule</th>
                  <th>Type</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {missions.map(m => {
                  const s = STATUS_BADGE[m.statut] || { label: m.statut, cls: 'badge-gray' };
                  return (
                    <tr key={m.id}>
                      <td><strong>{m.referenceSinistre}</strong><br /><span className="text-muted text-sm">{m.numeroMission}</span></td>
                      <td>{m.nomAssure}<br /><span className="text-muted text-sm">{m.telephoneAssure}</span></td>
                      <td>{m.marqueVehicule} {m.modeleVehicule}<br /><span className="text-muted text-sm">{m.immatriculation}</span></td>
                      <td><span className="badge badge-purple">{m.typeMission?.replace('_', ' ')}</span></td>
                      <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => navigate(`/missions/${m.id}`)}>
                          {t('missions.view')} →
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
