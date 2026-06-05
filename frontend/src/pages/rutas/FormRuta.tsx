import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { rutasApi } from '../../api/rutas';
import { expedientesApi } from '../../api/expedientes';
import Badge from '../../components/common/Badge';
import type { Expediente } from '../../types';

const POR_PAGINA_EXP = 10;

export default function FormRuta() {
  const { id } = useParams<{ id: string }>();
  const esEdicion = Boolean(id);
  const navigate = useNavigate();

  const [nombre, setNombre] = useState('');
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [expedientesSeleccionados, setExpedientesSeleccionados] = useState<Expediente[]>([]);

  const [busqueda, setBusqueda] = useState('');
  const [expedientesDisponibles, setExpedientesDisponibles] = useState<Expediente[]>([]);
  const [totalDisponibles, setTotalDisponibles] = useState(0);
  const [paginaExp, setPaginaExp] = useState(1);
  const [cargandoExp, setCargandoExp] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [cargandoRuta, setCargandoRuta] = useState(esEdicion);

  // Cargar ruta existente en modo edición
  useEffect(() => {
    if (!esEdicion || !id) return;
    setCargandoRuta(true);
    rutasApi
      .obtener(id)
      .then((ruta) => {
        setNombre(ruta.nombre);
        setOrigen(ruta.origen);
        setDestino(ruta.destino);
        // Convertir expedientes del detalle al tipo Expediente
        const exps: Expediente[] = ruta.expedientes.map((e) => ({
          id: e.id,
          folio: e.folio,
          nombreLugar: e.nombreLugar,
          comunidad: e.comunidad,
          estado: e.estado,
          puebloOriginario: '',
          investigadorId: '',
          fechaCreacion: '',
          fechaUltimaModificacion: '',
          fichaFisicaCargada: false,
          publicado: false,
          tipoEspacio: null,
        }));
        setExpedientesSeleccionados(exps);
      })
      .catch(() => setError('No se pudo cargar la ruta.'))
      .finally(() => setCargandoRuta(false));
  }, [esEdicion, id]);

  // Buscar expedientes disponibles
  const buscarExpedientes = (pag: number, q: string) => {
    setCargandoExp(true);
    expedientesApi
      .listar(pag, POR_PAGINA_EXP, q || undefined)
      .then((res) => {
        setExpedientesDisponibles(res.resultados);
        setTotalDisponibles(res.total);
      })
      .catch(() => null)
      .finally(() => setCargandoExp(false));
  };

  useEffect(() => {
    buscarExpedientes(1, '');
  }, []);

  const handleBuscarExp = (e: React.FormEvent) => {
    e.preventDefault();
    setPaginaExp(1);
    buscarExpedientes(1, busqueda);
  };

  const toggleExpediente = (exp: Expediente) => {
    setExpedientesSeleccionados((prev) => {
      const yaEsta = prev.some((e) => e.id === exp.id);
      return yaEsta ? prev.filter((e) => e.id !== exp.id) : [...prev, exp];
    });
  };

  const quitarExpediente = (expId: string) => {
    setExpedientesSeleccionados((prev) => prev.filter((e) => e.id !== expId));
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !origen.trim() || !destino.trim()) {
      setError('Nombre, origen y destino son obligatorios.');
      return;
    }
    setError('');
    setGuardando(true);
    const datos = {
      nombre: nombre.trim(),
      origen: origen.trim(),
      destino: destino.trim(),
      expedienteIds: expedientesSeleccionados.map((e) => e.id),
    };
    try {
      if (esEdicion && id) {
        await rutasApi.actualizar(id, datos);
        navigate(`/rutas/${id}`);
      } else {
        const nueva = await rutasApi.crear(datos);
        navigate(`/rutas/${nueva.id}`);
      }
    } catch {
      setError('Ocurrió un error al guardar la ruta.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargandoRuta) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  const idsSeleccionados = new Set(expedientesSeleccionados.map((e) => e.id));
  const totalPaginas = Math.ceil(totalDisponibles / POR_PAGINA_EXP);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate('/rutas')} title="Volver">
          <span className="material-icons">arrow_back</span>
        </button>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>
          {esEdicion ? 'Editar Ruta' : 'Nueva Ruta'}
        </h1>
      </div>

      <form onSubmit={handleGuardar} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Datos de la ruta */}
        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Datos de la ruta</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500 }}>Nombre de la ruta *</label>
            <input
              className="input"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Ruta ceremonial Huejuquilla - Wirikuta"
              required
            />
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500 }}>Origen (de dónde) *</label>
              <input
                className="input"
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                placeholder="Ej. Huejuquilla el Alto, Jalisco"
                required
              />
            </div>
            <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500 }}>Destino (a dónde) *</label>
              <input
                className="input"
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                placeholder="Ej. Real de Catorce, San Luis Potosí"
                required
              />
            </div>
          </div>
        </div>

        {/* Expedientes seleccionados */}
        {expedientesSeleccionados.length > 0 && (
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 12px' }}>
              Expedientes en esta ruta ({expedientesSeleccionados.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {expedientesSeleccionados.map((exp) => (
                <div
                  key={exp.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '8px 12px',
                    background: 'var(--color-surface)',
                    borderRadius: 6,
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-primary)' }}>
                    folder_open
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{exp.nombreLugar}</p>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {exp.comunidad} &middot; {exp.folio}
                    </p>
                  </div>
                  <Badge estado={exp.estado} />
                  <button
                    type="button"
                    className="btn-icon"
                    title="Quitar de la ruta"
                    onClick={() => quitarExpediente(exp.id)}
                  >
                    <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-danger, #dc2626)' }}>
                      remove_circle_outline
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selector de expedientes */}
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 12px' }}>
            Agregar expedientes
          </h2>

          <form onSubmit={handleBuscarExp} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span className="material-icons" style={{
                position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                fontSize: 16, color: 'var(--color-text-muted)',
              }}>search</span>
              <input
                className="input"
                style={{ paddingLeft: 34 }}
                placeholder="Buscar expediente..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-secondary">Buscar</button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {cargandoExp && (
              <div style={{ textAlign: 'center', padding: 24 }}>
                <span className="spinner" style={{ margin: '0 auto' }} />
              </div>
            )}
            {!cargandoExp && expedientesDisponibles.map((exp) => {
              const seleccionado = idsSeleccionados.has(exp.id);
              return (
                <label
                  key={exp.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 6,
                    border: `1px solid ${seleccionado ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    background: seleccionado ? 'var(--color-primary-light, #eff6ff)' : 'var(--color-surface)',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={seleccionado}
                    onChange={() => toggleExpediente(exp)}
                    style={{ width: 16, height: 16, accentColor: 'var(--color-primary)', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{exp.nombreLugar}</p>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {exp.comunidad}
                      {exp.folio ? ` · ${exp.folio}` : ''}
                    </p>
                  </div>
                  <Badge estado={exp.estado} />
                </label>
              );
            })}
            {!cargandoExp && expedientesDisponibles.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 16, fontSize: 14 }}>
                No se encontraron expedientes.
              </p>
            )}
          </div>

          {/* Paginación simple */}
          {totalPaginas > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={paginaExp === 1}
                onClick={() => { const p = paginaExp - 1; setPaginaExp(p); buscarExpedientes(p, busqueda); }}
              >
                <span className="material-icons" style={{ fontSize: 16 }}>chevron_left</span>
              </button>
              <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--color-text-secondary)' }}>
                {paginaExp} / {totalPaginas}
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={paginaExp >= totalPaginas}
                onClick={() => { const p = paginaExp + 1; setPaginaExp(p); buscarExpedientes(p, busqueda); }}
              >
                <span className="material-icons" style={{ fontSize: 16 }}>chevron_right</span>
              </button>
            </div>
          )}
        </div>

        {error && (
          <p style={{ color: 'var(--color-danger, #dc2626)', fontSize: 14, margin: 0 }}>{error}</p>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/rutas')}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando ? (
              <span className="spinner" style={{ width: 16, height: 16 }} />
            ) : (
              <>
                <span className="material-icons" style={{ fontSize: 16 }}>save</span>
                {esEdicion ? 'Guardar cambios' : 'Crear ruta'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
