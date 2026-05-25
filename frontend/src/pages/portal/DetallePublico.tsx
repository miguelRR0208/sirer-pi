import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../../api/client';

interface RegistroPublico {
  id: string;
  folio: string;
  nombreLugar: string;
  comunidad: string;
  puebloOriginario: string;
  tipoEspacio: string | null;
  estado: string;
  fechaCreacion: string;
  comoSeLlega?: string;
  numeroLevantamiento?: string;
}

export default function DetallePublico() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [registro, setRegistro] = useState<RegistroPublico | null>(null);

  useEffect(() => {
    if (!id) return;
    client.get<RegistroPublico>(`/catalogo/${id}`).then((r) => setRegistro(r.data)).catch(() => navigate('/portal'));
  }, [id]);

  if (!registro) {
    return <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="portal-header">
        <span className="portal-brand">SIRER-PI</span>
        <div style={{ flex: 1 }} />
        <nav className="portal-nav">
          <a onClick={() => navigate('/portal')}>Inicio</a>
          <a onClick={() => navigate('/portal/catalogo')}>Catálogo</a>
        </nav>
      </header>

      <div style={{ height: 40, background: '#F9FAFB', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 8, fontSize: 12, color: 'var(--color-text-muted)' }}>
        <span style={{ cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => navigate('/portal')}>Inicio</span>
        <span>›</span>
        <span style={{ cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => navigate('/portal/catalogo')}>Catálogo</span>
        <span>›</span>
        <span>{registro.nombreLugar}</span>
      </div>

      <div style={{ flex: 1, padding: '32px 40px', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'flex', gap: 32 }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>{registro.nombreLugar}</h1>
            <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 20 }}>
              {(registro.tipoEspacio ?? '').replace(/_/g, ' ')} · {registro.comunidad}
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Descripción</h2>
              <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--color-text-secondary)' }}>
                {registro.comoSeLlega ?? 'Sin descripción pública disponible.'}
              </p>
            </div>

            <div className="card">
              <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Ubicación general</h2>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                Municipio de {registro.numeroLevantamiento ?? '—'}, {registro.comunidad}
              </p>
              <div className="alert alert-info" style={{ marginTop: 12, fontSize: 12 }}>
                <span className="material-icons" style={{ fontSize: 14 }}>info</span>
                Las coordenadas exactas y elementos sagrados específicos no son visibles al público para proteger la integridad cultural del sitio.
              </div>
            </div>
          </div>

          <div style={{ width: 300, flexShrink: 0 }}>
            <div className="card">
              <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Multimedia</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[1, 2].map((i) => (
                  <div key={i} style={{ height: 90, borderRadius: 6, background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="material-icons" style={{ fontSize: 24, color: 'var(--color-text-muted)' }}>image</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 8 }}>
                Imágenes aprobadas: {new Date().toLocaleDateString('es-MX')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="portal-footer">
        <span>© 2025 INAH — Sistema de Registro de Rutas y Sitios Sagrados</span>
        <span style={{ color: '#8B1A1A' }}>Información pública</span>
      </footer>
    </div>
  );
}
