import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ArrowLeft, Home } from 'lucide-react';

export default function AccessDeniedPage() {
    const navigate = useNavigate();
    const { t } = useTranslation();

    return (
        <div className="page">
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '60vh',
                textAlign: 'center',
                padding: '40px 20px'
            }}>
                {/* Icon */}
                <div style={{
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #fee 0%, #fcc 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 24,
                    boxShadow: '0 8px 24px rgba(220, 38, 38, 0.2)'
                }}>
                    <AlertTriangle size={56} color="#dc2626" strokeWidth={1.5} />
                </div>

                {/* Title */}
                <h1 style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: '#1a1a1a',
                    margin: '0 0 8px 0'
                }}>
                    403 - Accès Refusé
                </h1>

                {/* Subtitle */}
                <p style={{
                    fontSize: 16,
                    color: '#666',
                    margin: '0 0 32px 0',
                    maxWidth: 400,
                    lineHeight: 1.5
                }}>
                    Désolé, vous n'avez pas les permissions nécessaires pour accéder à cette page.
                </p>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 12 }}>
                    <button
                        onClick={() => navigate(-1)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '12px 24px',
                            background: 'var(--bg)',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            color: 'var(--text)',
                            fontSize: 14,
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.background = 'var(--border)';
                            e.target.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.background = 'var(--bg)';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    >
                        <ArrowLeft size={16} />
                        Retour
                    </button>

                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '12px 24px',
                            background: 'var(--brand)',
                            border: 'none',
                            borderRadius: 8,
                            color: 'white',
                            fontSize: 14,
                            fontWeight: 500,
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(var(--brand-rgb), 0.3)',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.boxShadow = '0 4px 12px rgba(var(--brand-rgb), 0.4)';
                            e.target.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.boxShadow = '0 2px 8px rgba(var(--brand-rgb), 0.3)';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    >
                        <Home size={16} />
                        Tableau de bord
                    </button>
                </div>

                {/* Additional info */}
                <div style={{
                    marginTop: 40,
                    padding: '16px 20px',
                    background: 'rgba(255, 193, 7, 0.1)',
                    borderLeft: '4px solid #ffc107',
                    borderRadius: 8,
                    maxWidth: 500,
                    textAlign: 'left'
                }}>
                    <p style={{
                        margin: 0,
                        fontSize: 13,
                        color: '#856404',
                        lineHeight: 1.6
                    }}>
                        <strong>💡 Information:</strong> Cette page est réservée aux utilisateurs disposant de certains privilèges.
                        Si vous pensez avoir besoin d'y accéder, contactez votre administrateur.
                    </p>
                </div>
            </div>
        </div>
    );
}
