import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Circle, Clock, AlertTriangle, Calendar, RefreshCw } from 'lucide-react';
import { timelineAPI } from '../api';

export default function TimelineVisualization({ timelines, missionId, onRefresh }) {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const langIsAr = (i18n.language || '').toLowerCase().startsWith('ar');



  const tf = (key, ar, fr) => {
    const val = t(key);
    return (val && val !== key) ? val : (langIsAr ? ar : fr);
  };

  const handleInit = async () => {
    if (!missionId) return;
    setLoading(true);
    try {
      await timelineAPI.init(missionId);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Failed to init timeline:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!timelines || timelines.length === 0) {
    return (
      <div className="card">
        <div className="card-body" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ 
            width: 80, 
            height: 80, 
            borderRadius: '50%', 
            background: 'var(--bg-secondary)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <Clock size={40} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
          </div>
          <h3 style={{ fontSize: 18, marginBottom: 8 }}>
            {tf('mission_detail.timeline_tab.no_data_title', 'تعقب غير متوفر', 'Suivi non disponible')}
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
            {tf('mission_detail.timeline_tab.no_data_desc', 'هذه المهمة ليس لها جدول زمني بعد. يمكنك إنشاؤه الآن.', 'Cette mission n\'a pas encore de chronologie. Vous pouvez l\'initialiser maintenant.')}
          </p>
          <button 
            className="btn btn-primary" 
            onClick={handleInit} 
            disabled={loading || !missionId}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            {loading ? (
              <span className="loading-spin" style={{ width: 16, height: 16 }} />
            ) : (
              <RefreshCw size={16} />
            )}
            {tf('mission_detail.timeline_tab.init_btn', 'إنشاء الجدول الزمني', 'Initialiser le suivi')}
          </button>
        </div>
      </div>
    );
  }

  // Use the most recent timeline
  const timeline = timelines[0];
  let etapes = timeline.etapes || [];

  // ✅ SOLUTION: Trier les étapes par ordre
  etapes = [...etapes].sort((a, b) => (a.ordre || 0) - (b.ordre || 0));

  const getStatusIcon = (statut) => {
    switch (statut) {
      case 'TERMINEE':
        return <CheckCircle size={20} className="text-success" />;
      case 'EN_COURS':
        return <Clock size={20} className="text-warning" />;
      default:
        return <Circle size={20} className="text-secondary" />;
    }
  };

  const getStatusBadge = (statut, isCustom) => {
    if (isCustom) return 'badge-blue';
    switch (statut) {
      case 'TERMINEE':
        return 'badge-green';
      case 'EN_COURS':
        return 'badge-orange';
      default:
        return 'badge-gray';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString(langIsAr ? 'ar-MA' : 'fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDeadlineStatus = (etape) => {
    if (!etape.dateRealisation || !etape.delaiPrevuJours) return null;

    const dateCreation = new Date(timeline.createdAt);
    const datePrevu = new Date(dateCreation.getTime() + (etape.delaiPrevuJours * 24 * 60 * 60 * 1000));
    const dateReelle = new Date(etape.dateRealisation);

    const estRespecte = etape.respectDelai !== false;

    return {
      estRespecte,
      datePrevu,
      dateReelle,
      retard: !estRespecte
    };
  };

  // Calcul des statistiques
  const completedCount = etapes.filter(e => e.statutEtape === 'TERMINEE').length;
  const inProgressCount = etapes.filter(e => e.statutEtape === 'EN_COURS').length;
  const pendingCount = etapes.filter(e => e.statutEtape === 'NON_DEBUTE').length;
  const delayedCount = etapes.filter(e => e.respectDelai === false).length;
  const totalCount = etapes.length;
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="card">
      <div className="card-header">
        <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={16} />
          {tf('mission_detail.timeline_tab.title', 'الجدول الزمني', 'Timeline de la mission')}
          <span className="badge badge-blue" style={{ marginLeft: 'auto' }}>
            {completedCount} / {totalCount} {tf('mission_detail.timeline_tab.completed', 'مكتملة', 'complétées')}
          </span>
        </h3>
      </div>
      <div className="card-body">
        {/* Progress bar */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>{tf('mission_detail.timeline_tab.progress', 'التقدم', 'Progression')}</span>
            <span style={{ fontWeight: '600' }}>{progressPercentage}%</span>
          </div>
          <div style={{
            height: '8px',
            background: 'var(--bg-secondary)',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${progressPercentage}%`,
              background: 'linear-gradient(90deg, var(--primary) 0%, var(--success) 100%)',
              borderRadius: '4px',
              transition: 'width 0.5s ease'
            }} />
          </div>
        </div>

        {/* Timeline steps */}
        <div style={{ position: 'relative' }}>
          {/* Vertical line */}
          <div style={{
            position: 'absolute',
            left: '24px',
            top: '0',
            bottom: '0',
            width: '2px',
            background: 'var(--border-color)'
          }} />

          {etapes.map((etape, index) => {
            const deadlineStatus = getDeadlineStatus(etape);
            const isCompleted = etape.statutEtape === 'TERMINEE';
            // Custom events typically have an ordre > 10 since standard workflow has 11 steps
            const isCustomEvent = etape.ordre > 10 || etape.nomEtape?.includes('réaffectée');

            return (
              <div
                key={etape.id}
                style={{
                  display: 'flex',
                  gap: '16px',
                  marginBottom: '20px',
                  position: 'relative',
                  opacity: (isCompleted || isCustomEvent) ? 1 : 0.7
                }}
              >
                {/* Icon */}
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: isCustomEvent ? 'var(--info)' : (isCompleted ? 'var(--success)' : 'var(--bg-secondary)'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: (isCompleted || isCustomEvent) ? '#fff' : 'var(--text-secondary)',
                  flexShrink: 0,
                  zIndex: 1,
                  transition: 'all 0.3s ease'
                }}>
                  {isCustomEvent ? <AlertTriangle size={20} /> : getStatusIcon(etape.statutEtape)}
                </div>

                {/* Content */}
                <div style={{ flex: 1, paddingTop: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                    <span style={{
                      fontWeight: '600',
                      fontSize: '14px',
                      color: (isCompleted || isCustomEvent) ? 'var(--text-color)' : 'var(--text-secondary)'
                    }}>
                      {etape.nomEtape}
                    </span>
                    {isCustomEvent ? (
                      <span className="badge badge-purple" style={{ fontSize: '11px' }}>
                        {tf('mission_detail.timeline_tab.event', 'حدث', 'Événement')}
                      </span>
                    ) : (
                      <span className={`badge ${getStatusBadge(etape.statutEtape, false)}`} style={{ fontSize: '11px' }}>
                        {tf(`timeline.status.${etape.statutEtape?.toLowerCase()}`, etape.statutEtape || 'NON_DEBUTE')}
                      </span>
                    )}

                    {/* Deadline indicator - only for non-custom events */}
                    {deadlineStatus && !isCustomEvent && (
                      <span
                        className={`badge ${deadlineStatus.estRespecte ? 'badge-green' : 'badge-red'}`}
                        style={{ fontSize: '11px' }}
                        title={deadlineStatus.estRespecte ? 'Délai respecté' : 'Délai dépassé'}
                      >
                        {deadlineStatus.estRespecte ? (
                          <><CheckCircle size={10} /> {tf('mission_detail.timeline_tab.on_time', 'في الوقت', 'À temps')}</>
                        ) : (
                          <><AlertTriangle size={10} /> {tf('mission_detail.timeline_tab.delayed', 'متأخر', 'Retard')}</>
                        )}
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {isCompleted ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <Calendar size={12} />
                        {formatDate(etape.dateRealisation)}
                        {deadlineStatus && !deadlineStatus.estRespecte && (
                          <span style={{ color: 'var(--error)', marginLeft: '8px' }}>
                            (Prévu: {deadlineStatus.datePrevu.toLocaleDateString()})
                          </span>
                        )}
                      </div>
                    ) : (
                      <span>{tf('mission_detail.timeline_tab.not_started', 'لم يبدأ', 'Non commencé')}</span>
                    )}
                  </div>

                  {/* Deadline info for completed steps */}
                  {deadlineStatus && isCompleted && (
                    <div style={{
                      fontSize: '11px',
                      marginTop: '6px',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: deadlineStatus.estRespecte ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                      color: deadlineStatus.estRespecte ? 'var(--success)' : 'var(--error)',
                      display: 'inline-block'
                    }}>
                      {deadlineStatus.estRespecte
                        ? tf('mission_detail.timeline_tab.deadline_respected', 'الموعد محترم', 'Délai respecté')
                        : tf('mission_detail.timeline_tab.deadline_exceeded', 'تجاوز الموعد', 'Délai dépassé')}
                    </div>
                  )}
                </div>

                {/* Order number - Utilise etape.ordre directement */}
                <div style={{
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  fontWeight: '600',
                  paddingTop: '4px',
                  minWidth: '30px',
                  textAlign: 'right'
                }}>
                  #{etape.ordre}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary stats */}
        <div style={{
          marginTop: '24px',
          padding: '16px',
          background: 'var(--bg-secondary)',
          borderRadius: '8px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '12px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--success)' }}>
              {completedCount}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {tf('mission_detail.timeline_tab.completed', 'مكتملة', 'Complétées')}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--warning)' }}>
              {inProgressCount}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {tf('mission_detail.timeline_tab.in_progress', 'جارية', 'En cours')}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
              {pendingCount}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {tf('mission_detail.timeline_tab.pending', 'قيد الانتظار', 'À faire')}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--error)' }}>
              {delayedCount}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {tf('mission_detail.timeline_tab.delayed', 'متأخرة', 'Retards')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}