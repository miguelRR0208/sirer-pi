import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { portalApi, type RegistroPublico } from '../../api/portal';

export default function CatalogoPublico() {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [comunidad, setComunidad] = useState('');
  const [registros, setRegistros] = useState<RegistroPublico[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);

  const buscar = async (p = 1) => {
    setCargando(true);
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

  useEffect(() => { buscar(1); }, []);

  const handleBuscar = (e: FormEvent) => {
    e.preventDefault();
    buscar(1);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="portal-header">
        <span className="portal-brand">SIRER-PI</span>
        <div style={{ flex: 1 }} />
        <nav className="portal-nav">
          <a onClick={() => navigate('/portal')}>Inicio</a>
          <a onClick={() => navigate('/portal/catalogo')} style={{ fontWeight: 700 }}>Catálogo</a>
        </nav>
      </header>

      <div style={{ height: 40, background: '#F9FAFB', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 8, fontSize: 12, color: 'var(--color-text-muted)' }}>
        <span style={{ cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => navigate('/portal')}>Inicio</span>
        <span>›</span>
        <span>Catálogo</span>
      </div>

      <div style={{ flex: 1, padding: '24px 40px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Catálogo de Espacios Sagrados</h1>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
            Consulta pública de sitios registrados — Información de preservación patrimonial INAH
          </p>
        </div>

        <form onSubmit={handleBuscar} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="field" style={{ flex: 2, minWidth: 220, margin: 0 }}>
            <label style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Nombre del lugar</label>
            <div style={{ position: 'relative' }}>
              <span className="material-icons" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--color-text-muted)' }}>search</span>
              <input className="input" style={{ paddingLeft: 32 }} placeholder="Buscar por nombre..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            </div>
          </div>
          <div className="field" style={{ flex: 1, minWidth: 160, margin: 0 }}>
            <label style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Comunidad</label>
            <input className="input" placeholder="Filtrar por comunidad..." value={comunidad} onChange={(e) => setComunidad(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={cargando}>
            <span className="material-icons" style={{ fontSize: 16 }}>search</span>
            Buscar
          </button>
          {(busqueda || comunidad) && (
            <button type="button" className="btn btn-secondary" onClick={() => { setBusqueda(''); setComunidad(''); buscar(1); }}>
              <span className="material-icons" style={{ fontSize: 16 }}>clear</span>
              Limpiar
            </button>
          )}
        </form>

        {cargando && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <span className="spinner" style={{ width: 28, height: 28 }} />
          </div>
        )}

        {!cargando && registros.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 48 }}>
            <span className="material-icons" style={{ fontSize: 40, display: 'block', marginBottom: 8 }}>search_off</span>
            No se encontraron registros con los criterios indicados.
          </div>
        )}

        {!cargando && registros.length > 0 && (
          <>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              {total} registro{total !== 1 ? 's' : ''} en el catálogo
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {registros.map((r) => (
                <div
                  key={r.id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 8, cursor: 'pointer' }}
                  onClick={() => navigate(`/portal/registro/${r.id}`)}
                >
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                      Registrado: {new Date(r.fechaCreacion).toLocaleDateString('es-MX')}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 2 }}>
                      Ver detalle
                      <span className="material-icons" style={{ fontSize: 13 }}>chevron_right</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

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
        <span style={{ color: 'var(--color-primary)' }}>Información pública</span>
      </footer>
    </div>
  );
}
