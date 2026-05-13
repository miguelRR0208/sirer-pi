import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { portalApi } from '../../api/portal';
import type { Expediente } from '../../types';

export default function PortalPublico() {
  const navigate = useNavigate();
  const [registros, setRegistros] = useState<Expediente[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [avisoAceptado, setAvisoAceptado] = useState(false);

  useEffect(() => {
    portalApi.buscar().then((r) => setRegistros(r.data)).catch(() => null);
  }, []);

  const handleBuscar = (e: FormEvent) => {
    e.preventDefault();
    portalApi.buscar(busqueda).then((r) => setRegistros(r.data)).catch(() => null);
  };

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
          <span className="portal-brand">SIRE-PI</span>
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
          <p style={{ fontSize: 14, color: '#D1D5DB', marginBottom: 24 }}>
            Información de acceso público sobre rutas, sitios y lugares sagrados registrados por el INAH
          </p>
          <form onSubmit={handleBuscar} style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <input
              className="input"
              style={{ maxWidth: 480, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
              placeholder="Buscar por nombre del lugar, pueblo originario o tipo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
              <span className="material-icons" style={{ fontSize: 16 }}>search</span>
              Buscar
            </button>
          </form>
        </div>

        <div style={{ flex: 1, padding: '32px 60px' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>Registros Públicos</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
            {registros.map((r) => (
              <div
                key={r.id}
                className="card"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/portal/registro/${r.id}`)}
              >
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{r.nombreLugar}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                  {r.tipoEspacioSagrado.replace('_', ' ')} · {r.comunidad}
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {r.descripcion?.slice(0, 120) ?? 'Sin descripción pública.'}
                </div>
                <button
                  className="btn btn-ghost"
                  style={{ marginTop: 12, padding: '4px 0', fontSize: 12 }}
                >
                  Ver información →
                </button>
              </div>
            ))}
            {registros.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
                No se encontraron registros públicos.
              </div>
            )}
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
