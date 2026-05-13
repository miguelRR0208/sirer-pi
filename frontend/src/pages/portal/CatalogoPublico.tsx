import { useNavigate } from 'react-router-dom';

export default function CatalogoPublico() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="portal-header">
        <span className="portal-brand">SIRE-PI</span>
        <div style={{ flex: 1 }} />
        <nav className="portal-nav">
          <a onClick={() => navigate('/portal')}>Inicio</a>
          <a onClick={() => navigate('/portal/catalogo')}>Catálogo</a>
        </nav>
      </header>

      <div style={{ height: 40, background: '#F9FAFB', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 8, fontSize: 12, color: 'var(--color-text-muted)' }}>
        <span style={{ cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => navigate('/portal')}>Inicio</span>
        <span>›</span>
        <span>Catálogo</span>
      </div>

      <div style={{ flex: 1, padding: '48px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <span className="material-icons" style={{ fontSize: 48, color: '#9CA3AF' }}>schedule</span>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-secondary)' }}>Catálogo de Espacios Sagrados — Próxima Iteración</h1>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', maxWidth: 480, textAlign: 'center', lineHeight: 1.7 }}>
          El catálogo público (<strong>CU-09</strong>) y la generación de catálogo (<strong>CU-20</strong>) están programados
          para implementarse en el siguiente sprint.
        </p>
        <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 6, padding: '10px 20px', fontSize: 12, color: '#92400E' }}>
          <strong>CU-09 / CU-20</strong> — Catálogo público y generación: Se implementarán en el siguiente sprint
        </div>
      </div>

      <footer className="portal-footer">
        <span>© 2025 INAH — Sistema de Registro de Rutas y Sitios Sagrados</span>
        <span style={{ color: 'var(--color-primary)' }}>Información pública</span>
      </footer>
    </div>
  );
}
