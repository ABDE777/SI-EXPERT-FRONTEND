import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/authSlice';
import api from '../api';
import { showError } from '../components/Notification';
import {
  TrendingUp, Users, FileText, DollarSign, Clock, Calendar,
  ArrowUp, ArrowDown, CheckCircle, AlertCircle, XCircle
} from 'lucide-react';

export default function AnalyticsDashboardPage() {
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

  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [dateRange, setDateRange] = useState({
    debut: new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0],
    fin: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const response = await api.get('/analytics/dashboard', {
        params: {
          dateDebut: dateRange.debut,
          dateFin: dateRange.fin,
        },
      });
      setAnalytics(response.data);
    } catch (err) {
      showError(err.response?.data?.message || 'Erreur lors du chargement des analytics');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
    <div className="stat-card" style={{ background: 'var(--card-bg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{title}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)' }}>{value}</div>
          {subtitle && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{subtitle}</div>}
        </div>
        <div className={`stat-icon ${color}`} style={{ background: `var(--${color})`, padding: 10, borderRadius: 8 }}>
          <Icon size={24} strokeWidth={1.5} color="white" />
        </div>
      </div>
      {trend !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: trend >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          {trend >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
          <span>{Math.abs(trend)}% vs période précédente</span>
        </div>
      )}
    </div>
  );

  const SectionCard = ({ title, icon: Icon, children }) => (
    <div className="card">
      <div className="card-header">
        <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Icon size={16} />
          {title}
        </span>
      </div>
      <div className="card-body">{children}</div>
    </div>
  );

  if (loading) {
    return (
      <div className="page" style={{ direction: pageDir, textAlign: pageAlign }}>
        <div style={{ padding: 80, textAlign: 'center' }}>
          <span className="loading-spin dark" />
        </div>
      </div>
    );
  }

  const missions = analytics?.missions || {};
  const notesHonoraires = analytics?.notesHonoraires || {};
  const experts = analytics?.experts || {};
  const financier = analytics?.financier || {};
  const delais = analytics?.delais || {};

  return (
    <div className="page" style={{ direction: pageDir, textAlign: pageAlign }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>{tf('analytics.title', 'لوحة التحليلات', 'Tableau de bord Analytics')}</h1>
          <p>{tf('analytics.subtitle', 'تحليلات متقدمة وأداء النظام', 'Analyses avancées et performance du système')}</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            type="date"
            className="form-control"
            value={dateRange.debut}
            onChange={(e) => setDateRange({ ...dateRange, debut: e.target.value })}
            style={{ width: 150, fontSize: 13 }}
          />
          <span style={{ color: 'var(--text-muted)' }}>à</span>
          <input
            type="date"
            className="form-control"
            value={dateRange.fin}
            onChange={(e) => setDateRange({ ...dateRange, fin: e.target.value })}
            style={{ width: 150, fontSize: 13 }}
          />
        </div>
      </div>

      {/* Key Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 20 }}>
        <StatCard
          title={tf('analytics.total_missions', 'إجمالي المهام', 'Total Missions')}
          value={missions.total || 0}
          icon={FileText}
          color="primary"
          subtitle={`${missions.nouvelles || 0} nouvelles`}
        />
        <StatCard
          title={tf('analytics.missions_en_cours', 'المهام الجارية', 'Missions en cours')}
          value={missions.enCours || 0}
          icon={Clock}
          color="purple"
        />
        <StatCard
          title={tf('analytics.taux_cloture', 'معدل الإغلاق', 'Taux de clôture')}
          value={`${missions.total > 0 ? Math.round(((missions.cloturees || 0) / missions.total) * 100) : 0}%`}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title={tf('analytics.montant_notes', 'مبلغ مذكرات الأتعاب', 'Montant Notes Honoraires')}
          value={`${(notesHonoraires.montantTotal || 0).toFixed(2)} DH`}
          icon={DollarSign}
          color="blue"
          subtitle={`${(notesHonoraires.montantImpaye || 0).toFixed(2)} DH impayés`}
        />
      </div>

      {/* Mission Statistics */}
      <SectionCard title={tf('analytics.missions_stats', 'إحصائيات المهام', 'Statistiques Missions')} icon={FileText}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--brand)' }}>{missions.nouvelles || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tf('statuts.NOUVELLE', 'جديدة', 'Nouvelles')}</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--success)' }}>{missions.acceptees || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tf('statuts.ACCEPTEE', 'مقبولة', 'Acceptées')}</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--purple)' }}>{missions.enCours || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tf('statuts.EN_COURS', 'جارية', 'En cours')}</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>{missions.cloturees || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tf('statuts.CLOTUREE', 'مغلقة', 'Clôturées')}</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--danger)' }}>{missions.refusees || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tf('statuts.REFUSEE', 'مرفوضة', 'Refusées')}</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--orange)' }}>{missions.enCarence || 0}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tf('common.carence', 'عجز', 'Carence')}</div>
          </div>
        </div>
      </SectionCard>

      {/* Notes Honoraires Statistics */}
      <SectionCard title={tf('analytics.notes_stats', 'إحصائيات مذكرات الأتعاب', 'Statistiques Notes Honoraires')} icon={DollarSign}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.total_notes', 'إجمالي المذكرات', 'Total Notes')}</div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{notesHonoraires.total || 0}</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.montant_total', 'المبلغ الإجمالي', 'Montant Total')}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--brand)' }}>{(notesHonoraires.montantTotal || 0).toFixed(2)} DH</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.montant_regle', 'المبلغ المسدد', 'Montant Réglé')}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--success)' }}>{(notesHonoraires.montantRegle || 0).toFixed(2)} DH</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.montant_impaye', 'المبلغ غير المسدد', 'Montant Impayé')}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--danger)' }}>{(notesHonoraires.montantImpaye || 0).toFixed(2)} DH</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.taux_recouvrement', 'معدل التحصيل', 'Taux de Recouvrement')}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: notesHonoraires.tauxRecouvrement >= 80 ? 'var(--success)' : 'var(--orange)' }}>
              {(notesHonoraires.tauxRecouvrement || 0).toFixed(1)}%
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Expert Performance */}
      <SectionCard title={tf('analytics.expert_performance', 'أداء الخبراء', 'Performance des Experts')} icon={Users}>
        {experts.experts && experts.experts.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: 12, textAlign: pageAlign }}>{tf('analytics.expert', 'الخبير', 'Expert')}</th>
                <th style={{ padding: 12, textAlign: pageAlign }}>{tf('analytics.missions_total', 'إجمالي المهام', 'Missions Total')}</th>
                <th style={{ padding: 12, textAlign: pageAlign }}>{tf('analytics.missions_en_cours', 'المهام الجارية', 'En cours')}</th>
                <th style={{ padding: 12, textAlign: pageAlign }}>{tf('analytics.missions_cloturees', 'المهام المغلقة', 'Clôturées')}</th>
                <th style={{ padding: 12, textAlign: pageAlign }}>{tf('analytics.taux_cloture', 'معدل الإغلاق', 'Taux')}</th>
              </tr>
            </thead>
            <tbody>
              {experts.experts.map((expert) => {
                const taux = expert.missionsTotal > 0 ? ((expert.missionsCloturees / expert.missionsTotal) * 100).toFixed(1) : 0;
                return (
                  <tr key={expert.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: 12 }}>
                      <strong>{expert.nom}</strong>
                      {expert.numeroAgrement && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{expert.numeroAgrement}</div>}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center' }}>{expert.missionsTotal}</td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <span className="badge badge-purple">{expert.missionsEnCours}</span>
                    </td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <span className="badge badge-green">{expert.missionsCloturees}</span>
                    </td>
                    <td style={{ padding: 12, textAlign: 'center' }}>
                      <span className={`badge ${taux >= 80 ? 'badge-green' : taux >= 50 ? 'badge-orange' : 'badge-red'}`}>
                        {taux}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <Users size={40} strokeWidth={1} />
            <p>{tf('analytics.no_experts', 'لا توجد بيانات للخبراء', 'Aucune donnée pour les experts')}</p>
          </div>
        )}
      </SectionCard>

      {/* Delais Metrics */}
      <SectionCard title={tf('analytics.delais', 'الآجال', 'Délais de traitement')} icon={Clock}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <Clock size={32} strokeWidth={1.5} color="var(--brand)" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{tf('analytics.delai_moyen', 'المعدل', 'Délai Moyen')}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--brand)' }}>{delais.delaiMoyenJours || 0} <span style={{ fontSize: 14 }}>jours</span></div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <ArrowUp size={32} strokeWidth={1.5} color="var(--success)" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{tf('analytics.delai_min', 'الأدنى', 'Délai Min')}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--success)' }}>{delais.delaiMinJours || 0} <span style={{ fontSize: 14 }}>jours</span></div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8, textAlign: 'center' }}>
            <ArrowDown size={32} strokeWidth={1.5} color="var(--danger)" style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{tf('analytics.delai_max', 'الأقصى', 'Délai Max')}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--danger)' }}>{delais.delaiMaxJours || 0} <span style={{ fontSize: 14 }}>jours</span></div>
          </div>
        </div>
      </SectionCard>

      {/* Financial Overview */}
      <SectionCard title={tf('analytics.financier', 'المالية', 'Vue Financière')} icon={DollarSign}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.total_devis', 'إجمالي عروض الأسعار', 'Total Devis Accordés')}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--brand)' }}>{(financier.totalDevisAccordes || 0).toFixed(2)} DH</div>
          </div>
          <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{tf('analytics.total_general', 'المبلغ الإجمالي', 'Total Général')}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--success)' }}>{(financier.totalGeneral || 0).toFixed(2)} DH</div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
