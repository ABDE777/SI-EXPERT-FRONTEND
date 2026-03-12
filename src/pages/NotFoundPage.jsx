import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Home, ArrowLeft, HelpCircle } from 'lucide-react';

/**
 * NotFoundPage - Custom 404 Page for SI Expert
 * Aligned with Wafa Assurance brand identity.
 * Features:
 * - Responsive layout
 * - Brand colors (#f59e0b)
 * - Friendly 404 message
 * - Call-to-action buttons
 * - Lightweight animation (hover effects)
 */
export default function NotFoundPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'var(--bg)',
        textAlign: 'center',
        padding: '40px 24px',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Decorative Brand Element */}
      <div
        style={{
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: 'var(--brand-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 32,
          position: 'relative',
          boxShadow: '0 20px 40px rgba(245, 158, 11, 0.15)',
        }}
      >
        <Search size={64} color="var(--brand)" strokeWidth={1.5} />
        <div
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            background: 'var(--surface)',
            borderRadius: '50%',
            padding: 6,
            boxShadow: 'var(--shadow)',
          }}
        >
          <HelpCircle size={20} color="var(--warning)" />
        </div>
      </div>

      {/* Company Name / Brand Header */}
      <div
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: 'var(--brand)',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: 12,
        }}
      >
        Wafa Assurance
      </div>

      {/* Main Title */}
      <h1
        style={{
          fontSize: 'clamp(32px, 8vw, 48px)',
          fontWeight: 800,
          color: 'var(--text)',
          margin: '0 0 16px 0',
          lineHeight: 1.1,
        }}
      >
        404 - {t('common.not_found') || 'Page Introuvable'}
      </h1>

      {/* Description */}
      <p
        style={{
          fontSize: 18,
          color: 'var(--text-muted)',
          margin: '0 0 40px 0',
          maxWidth: 500,
          lineHeight: 1.6,
        }}
      >
        {t('error.404_desc') ||
          "Désolé, la page que vous recherchez semble avoir disparu ou n'a jamais existé dans l'Espace Expert."}
      </p>

      {/* Action Buttons */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <button
          onClick={() => navigate(-1)}
          aria-label="Retourner à la page précédente"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 28px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            color: 'var(--text)',
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: 'var(--shadow-sm)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = 'var(--shadow)';
            e.currentTarget.style.borderColor = 'var(--brand)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
            e.currentTarget.style.borderColor = 'var(--border)';
          }}
        >
          <ArrowLeft size={18} />
          {t('common.back') || 'Retour'}
        </button>

        <button
          onClick={() => navigate('/dashboard')}
          aria-label="Aller au tableau de bord"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 32px',
            background: 'var(--brand)',
            border: 'none',
            borderRadius: 12,
            color: 'white',
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow =
              '0 8px 20px rgba(245, 158, 11, 0.4)';
            e.currentTarget.style.background = 'var(--brand-dark)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow =
              '0 4px 12px rgba(245, 158, 11, 0.3)';
            e.currentTarget.style.background = 'var(--brand)';
          }}
        >
          <Home size={18} />
          {t('nav.dashboard') || 'Tableau de Bord'}
        </button>
      </div>

      {/* Footer Branding */}
      <div
        style={{
          marginTop: 80,
          paddingTop: 32,
          borderTop: '1px solid var(--border)',
          width: '100%',
          maxWidth: 600,
          fontSize: 12,
          color: 'var(--text-light)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span>© 2026 Wafa Assurance</span>
        <span style={{ color: 'var(--border-strong)' }}>|</span>
        <span>SI Expert System</span>
      </div>
    </div>
  );
}
