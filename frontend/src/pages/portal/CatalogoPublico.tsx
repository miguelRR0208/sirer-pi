import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { portalApi } from '../../api/portal';
import type { Expediente } from '../../types';

export default function CatalogoPublico() {
  const navigate = useNavigate();
  const [registros, setRegistros] = useState<Expediente[]>([]);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    portalApi.catalogo().then((r) => setRegistros(r.data)).catch(() => null);
  }, []);

  const filtrados = registros.filter((r) =>
    r.nombreLugar.toLowerCase().includes(busqueda.toLowerCase()) ||
    r.comunidad.toLowerCase().includes(busqueda.toLowerCase())
  );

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

      <div style={{ flex: 1, padding: '24px 40px' }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Catálogo de Espacios Sagrados</h1>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Registros con información de acceso público</p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 420 }}>
            <span className="material-icons" style={{
              position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
              fontSize: 16, color: 'var(--color-text-muted)',
            }}>search</span>
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Buscar en el catálogo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {filtrados.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/portal/registro/${r.id}`)}
            >
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{r.nombreLugar}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                {r.comunidad} · {r.tipoEspacioSagrado.replace('_', ' ')}
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                {r.descripcion?.slice(0, 100) ?? 'Sin descripción.'}
              </p>
              <span style={{ fontSize: 12, color: 'var(--color-primary)', marginTop: 10, display: 'block' }}>
                Ver más →
              </span>
            </div>
          ))}
          {filtrados.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
              No se encontraron registros.
            </div>
          )}
        </div>
      </div>

      <footer className="portal-footer">
        <span>© 2025 INAH — Sistema de Registro de Rutas y Sitios Sagrados</span>
        <span style={{ color: '#8B1A1A' }}>Información pública</span>
      </footer>
    </div>
  );
}
