import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PortalPublico() {
  const navigate = useNavigate();
  const [avisoAceptado, setAvisoAceptado] = useState(false);

  return (
    <>
      {!avisoAceptado && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 560 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="material-icons" style={{ fontSize: 28, color: 'var(--color-primary)' }}>gavel</span>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>Aviso Cultural Importante</h2>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--color-text-secondary)' }}>
                La información presentada respeta los derechos culturales de los pueblos originarios.
                Las coordenadas exactas y datos rituales <strong>no son accesibles al público</strong>.
                Esta plataforma tiene fines de preservación patrimonial conforme a la normativa del INAH.
              </p>
              <button className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={() => setAvisoAceptado(true)}>
                Entendido, continuar
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <header className="portal-header">
          <span className="portal-brand">SIRER-PI</span>
          <div style={{ flex: 1 }} />
          <nav className="portal-nav">
            <a onClick={() => navigate('/portal')}>Inicio</a>
            <a onClick={() => navigate('/portal/catalogo')}>Catálogo</a>
          </nav>
        </header>

        <div style={{
          background: 'var(--color-sidebar)', color: '#fff',
          padding: '40px 60px', textAlign: 'center',
        }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>
            Patrimonio Cultural de los Pueblos Originarios de Zacatecas
          </h1>
          <p style={{ fontSize: 14, color: '#D1D5DB' }}>
            Información de acceso público sobre rutas, sitios y lugares sagrados registrados por el INAH
          </p>
        </div>

        <div style={{ flex: 1, padding: '48px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <span className="material-icons" style={{ fontSize: 48, color: '#9CA3AF' }}>schedule</span>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text-secondary)' }}>Portal Público — Próxima Iteración</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', maxWidth: 480, textAlign: 'center', lineHeight: 1.7 }}>
            El portal de consulta pública (<strong>CU-09</strong>) está programado para implementarse en el siguiente sprint.
            La búsqueda y visualización de registros públicos estará disponible próximamente.
          </p>
          <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 6, padding: '10px 20px', fontSize: 12, color: '#92400E' }}>
            <strong>CU-09</strong> — Consulta de portal público: Se implementará en el siguiente sprint
          </div>
        </div>

        <footer className="portal-footer">
          <span>© 2025 INAH — Sistema de Registro de Rutas y Sitios Sagrados</span>
          <span style={{ color: '#8B1A1A' }}>Información pública</span>
        </footer>
      </div>
    </>
  );
}
