import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { portalApi } from '../../api/portal';

interface RegistroPublico {
  id: string;
  folio: string;
  nombreLugar: string;
  comunidad: string;
  puebloOriginario: string;
  tipoEspacio: string | null;
  estado: string;
  fechaCreacion: string;
}

export default function PortalPublico() {
  const navigate = useNavigate();
  const [avisoAceptado, setAvisoAceptado] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [comunidad, setComunidad] = useState('');
  const [registros, setRegistros] = useState<RegistroPublico[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(false);
  const [buscado, setBuscado] = useState(false);

  const buscar = async (p = 1) => {
    setCargando(true);
    setBuscado(true);
    try {
      const data = await portalApi.buscar(busqueda || undefined, comunidad || undefined, p);
      setRegistros(data.registros);
      setTotal(data.total);
      setPagina(p);
    } catch {
      setRegistros([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (avisoAceptado) buscar(1);
  }, [avisoAceptado]);

  const handleBuscar = (e: FormEvent) => {
    e.preventDefault();
    buscar(1);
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
          <span className="portal-brand">SIRER-PI</span>
          <div style={{ flex: 1 }} />
          <nav className="portal-nav">
            <a onClick={() => navigate('/portal')}>Inicio</a>
            <a onClick={() => navigate('/portal/catalogo')}>Catálogo</a>
          </nav>
        </header>

        <div style={{ background: 'var(--color-sidebar)', color: '#fff', padding: '32px 60px' }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
            Patrimonio Cultural de los Pueblos Originarios
          </h1>
          <p style={{ fontSize: 13, color: '#D1D5DB' }}>
            Consulta pública de espacios sagrados registrados por el INAH — Información de preservación patrimonial
          </p>
        </div>

        <div style={{ padding: '24px 60px', display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
          {/* Buscador */}
          <form onSubmit={handleBuscar} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="field" style={{ flex: 2, minWidth: 220, margin: 0 }}>
              <label style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Buscar por nombre del lugar</label>
              <div style={{ position: 'relative' }}>
                <span className="material-icons" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--color-text-muted)' }}>search</span>
                <input className="input" style={{ paddingLeft: 32 }} placeholder="Nombre del lugar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
              </div>
            </div>
            <div className="field" style={{ flex: 1, minWidth: 160, margin: 0 }}>
              <label style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Comunidad</label>
              <input className="input" placeholder="Comunidad..." value={comunidad} onChange={(e) => setComunidad(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={cargando}>
              <span className="material-icons" style={{ fontSize: 16 }}>search</span>
              Buscar
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => portalApi.descargarCatalogo(comunidad || undefined)}
              title="Descargar catálogo en Excel"
            >
              <span className="material-icons" style={{ fontSize: 16 }}>download</span>
              Descargar catálogo
            </button>
          </form>

          {/* Resultados */}
          {cargando && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
              <span className="spinner" style={{ width: 28, height: 28 }} />
            </div>
          )}

          {!cargando && buscado && registros.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 40 }}>
              <span className="material-icons" style={{ fontSize: 40, display: 'block', marginBottom: 8 }}>search_off</span>
              No se encontraron registros públicos con los criterios de búsqueda.
            </div>
          )}

          {!cargando && registros.length > 0 && (
            <>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                {total} registro{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                {registros.map((r) => (
                  <div key={r.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: 11, color: 'var(--color-primary)', fontWeight: 600 }}>{r.folio}</span>
                      {r.tipoEspacio && (
                        <span className="badge" style={{ background: '#EDE9FE', color: '#7C3AED', fontSize: 10 }}>{r.tipoEspacio}</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{r.nombreLugar}</h3>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                        <span className="material-icons" style={{ fontSize: 13, verticalAlign: 'middle' }}>people</span>
                        {r.puebloOriginario}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>·</span>
                      <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                        <span className="material-icons" style={{ fontSize: 13, verticalAlign: 'middle' }}>location_on</span>
                        {r.comunidad}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                      Registrado: {new Date(r.fechaCreacion).toLocaleDateString('es-MX')}
                    </div>
                  </div>
                ))}
              </div>

              {/* Paginación */}
              {total > 20 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                  <button className="btn btn-secondary" disabled={pagina === 1} onClick={() => buscar(pagina - 1)}>
                    <span className="material-icons" style={{ fontSize: 16 }}>chevron_left</span>
                    Anterior
                  </button>
                  <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--color-text-secondary)' }}>
                    Página {pagina} de {Math.ceil(total / 20)}
                  </span>
                  <button className="btn btn-secondary" disabled={pagina * 20 >= total} onClick={() => buscar(pagina + 1)}>
                    Siguiente
                    <span className="material-icons" style={{ fontSize: 16 }}>chevron_right</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <footer className="portal-footer">
          <span>© 2025 INAH — Sistema de Registro de Rutas y Sitios Sagrados</span>
          <span style={{ color: '#8B1A1A' }}>Información pública</span>
        </footer>
      </div>
    </>
  );
}
