import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import type { Expediente } from '../../types';

const TABS = ['Datos Generales', 'Ubicación', 'Historia Oral', 'Elementos', 'Conservación', 'Técnicos / Aval'];

interface Secciones {
  historiaOral?: {
    historiaRelatos?: string | null;
    informantes?: Array<{ nombre: string; procedencia?: string; cargoRol?: string }>;
    rituales?: Array<{ tipo: string; tipoPersonalizado?: string; nombre: string; temporalidad?: string; descripcion?: string }>;
  } | null;
  elementos?: Array<{
    id?: string; tipo: string; forma: string;
    ancestroDeidad?: string | null; usoLugar?: string | null;
    caracteristicas?: string | null; elementosLugar?: string | null;
    largoM?: number | null; anchoM?: number | null; altoM?: number | null; perimetroM?: number | null;
  }>;
  conservacion?: {
    danosHumanos?: string | null; danosNaturales?: string | null;
    riesgosHumanos?: string | null; riesgosNaturales?: string | null;
  } | null;
  datosTecnicos?: {
    fechaLevantamiento?: string | Date | null; horaInicio?: string | null; horaFin?: string | null;
    numeroFotografias?: number | null; numeroGrabaciones?: number | null;
    duracionTotalGrabaciones?: string | null; integrantesEquipo?: string[];
    comentariosFinales?: string | null;
  } | null;
  aval?: { autoridad?: string; participantes?: Array<{ nombre: string; cargo: string }> } | null;
}

function Campo({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</span>
      <span style={{ fontSize: 14, lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}

function EmptyState({ mensaje }: { mensaje: string }) {
  return (
    <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '32px 0', fontSize: 13 }}>
      <span className="material-icons" style={{ fontSize: 32, display: 'block', marginBottom: 8, opacity: 0.4 }}>inbox</span>
      {mensaje}
    </div>
  );
}

export default function DetalleExpediente() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'Administrador';

  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [secciones, setSecciones] = useState<Secciones>({});
  const [tabActiva, setTabActiva] = useState(0);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);
  const [publicando, setPublicando] = useState(false);

  useEffect(() => {
    if (!id) return;
    expedientesApi.obtener(id).then(setExpediente).catch(() => navigate('/expedientes'));
    expedientesApi.obtenerSecciones(id).then(setSecciones).catch(() => setSecciones({}));
  }, [id]);

  const esCreadorActual = !esAdmin && expediente?.investigadorId === usuario?.id;

  const handleEliminar = async () => {
    if (!id) return;
    setEliminando(true);
    await expedientesApi.eliminar(id).catch(() => null);
    navigate('/expedientes');
  };

  const handlePublicar = async () => {
    if (!id || !expediente) return;
    setPublicando(true);
    try {
      await expedientesApi.publicar(id);
      setExpediente({ ...expediente, publicado: true });
    } catch { } finally { setPublicando(false); }
  };

  const handleDespublicar = async () => {
    if (!id || !expediente) return;
    setPublicando(true);
    try {
      await expedientesApi.despublicar(id);
      setExpediente({ ...expediente, publicado: false });
    } catch { } finally { setPublicando(false); }
  };

  const handleRegresarBorrador = async () => {
    if (!id) return;
    setCambiandoEstado(true);
    try {
      const actualizado = await expedientesApi.cambiarEstado(id, 'Borrador');
      setExpediente(actualizado as Expediente);
    } catch { } finally { setCambiandoEstado(false); }
  };

  if (!expediente) {
    return <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  const renderTab = () => {
    switch (tabActiva) {
      case 0:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <Campo label="Nombre del Lugar" value={expediente.nombreLugar} />
            <Campo label="Pueblo Originario" value={expediente.puebloOriginario} />
            <Campo label="Comunidad" value={expediente.comunidad} />
            <Campo label="No. de Levantamiento" value={expediente.numeroLevantamiento} />
            <Campo label="Tipo de Espacio Sagrado" value={expediente.tipoEspacio ?? undefined} />
            <Campo label="Fecha de Levantamiento" value={expediente.fechaLevantamiento ? new Date(expediente.fechaLevantamiento).toLocaleDateString('es-MX') : undefined} />
            {expediente.comoSeLlega && (
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Cómo se llega</span>
                <span style={{ fontSize: 14, lineHeight: 1.6 }}>{expediente.comoSeLlega}</span>
              </div>
            )}
          </div>
        );

      case 1:
        return (
          <div>
            <div className="alert alert-info" style={{ marginBottom: 16, fontSize: 12 }}>
              <span className="material-icons" style={{ fontSize: 14 }}>lock</span>
              Los datos geográficos (coordenadas, mapa) son una sección de acceso restringido. Se gestionan en el formulario de edición.
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => navigate(`/expedientes/${id}/editar`)}>
                <span className="material-icons" style={{ fontSize: 14 }}>edit_location</span>
                Editar datos de ubicación
              </button>
            </div>
          </div>
        );

      case 2: {
        const h = secciones.historiaOral;
        if (!h || (!h.historiaRelatos && !h.informantes?.length && !h.rituales?.length)) {
          return <EmptyState mensaje="Sin datos de historia oral registrados. Completar en el formulario de edición." />;
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {h.historiaRelatos && (
              <div>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Relato histórico</span>
                <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 6, whiteSpace: 'pre-wrap' }}>{h.historiaRelatos}</p>
              </div>
            )}
            {(h.informantes?.length ?? 0) > 0 && (
              <div>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Informantes ({h.informantes!.length})
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {h.informantes!.map((inf, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '8px 12px', background: '#F9FAFB', borderRadius: 6 }}>
                      <Campo label="Nombre" value={inf.nombre} />
                      <Campo label="Procedencia" value={inf.procedencia} />
                      <Campo label="Cargo / Rol" value={inf.cargoRol} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(h.rituales?.length ?? 0) > 0 && (
              <div>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Rituales y prácticas ({h.rituales!.length})
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                  {h.rituales!.map((rit, i) => (
                    <div key={i} style={{ padding: '10px 14px', background: '#F9FAFB', borderRadius: 6, borderLeft: '3px solid var(--color-primary)' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{rit.nombre}</span>
                        <span className="badge" style={{ background: '#FEF3C7', color: '#92400E', fontSize: 10 }}>{rit.tipoPersonalizado || rit.tipo}</span>
                        {rit.temporalidad && <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{rit.temporalidad}</span>}
                      </div>
                      {rit.descripcion && <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>{rit.descripcion}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case 3: {
        const elems = secciones.elementos ?? [];
        if (!elems.length) return <EmptyState mensaje="Sin elementos físicos registrados. Completar en el formulario de edición." />;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {elems.map((el, i) => (
              <div key={i} style={{ padding: '12px 14px', background: '#F9FAFB', borderRadius: 6 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
                  <Campo label="Tipo" value={el.tipo} />
                  <Campo label="Forma" value={el.forma.replace(/_/g, ' ')} />
                  <Campo label="Ancestro / Deidad" value={el.ancestroDeidad} />
                  <Campo label="Uso del lugar" value={el.usoLugar} />
                </div>
                {(el.largoM || el.anchoM || el.altoM || el.perimetroM) && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
                    <Campo label="Largo (m)" value={el.largoM} />
                    <Campo label="Ancho (m)" value={el.anchoM} />
                    <Campo label="Alto (m)" value={el.altoM} />
                    <Campo label="Perímetro (m)" value={el.perimetroM} />
                  </div>
                )}
                {el.caracteristicas && <div style={{ marginTop: 8 }}><Campo label="Características" value={el.caracteristicas} /></div>}
                {el.elementosLugar && <div style={{ marginTop: 8 }}><Campo label="Elementos del lugar" value={el.elementosLugar} /></div>}
              </div>
            ))}
          </div>
        );
      }

      case 4: {
        const c = secciones.conservacion;
        if (!c || (!c.danosHumanos && !c.danosNaturales && !c.riesgosHumanos && !c.riesgosNaturales)) {
          return <EmptyState mensaje="Sin datos de conservación registrados. Completar en el formulario de edición." />;
        }
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <Campo label="Daños por causas humanas" value={c.danosHumanos} />
            <Campo label="Daños por causas naturales" value={c.danosNaturales} />
            <Campo label="Riesgos humanos" value={c.riesgosHumanos} />
            <Campo label="Riesgos naturales" value={c.riesgosNaturales} />
          </div>
        );
      }

      case 5: {
        const dt = secciones.datosTecnicos;
        const av = secciones.aval;
        const hayDT = dt && (dt.fechaLevantamiento || dt.horaInicio || dt.integrantesEquipo?.length);
        const hayAval = av && av.autoridad;
        if (!hayDT && !hayAval) {
          return <EmptyState mensaje="Sin datos técnicos ni aval registrados. Completar en el formulario de edición." />;
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {hayDT && (
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--color-text-secondary)' }}>Datos del levantamiento</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  {dt!.fechaLevantamiento && (
                    <Campo label="Fecha" value={new Date(dt!.fechaLevantamiento as string).toLocaleDateString('es-MX')} />
                  )}
                  <Campo label="Hora inicio" value={dt!.horaInicio} />
                  <Campo label="Hora fin" value={dt!.horaFin} />
                  <Campo label="No. fotografías" value={dt!.numeroFotografias} />
                  <Campo label="No. grabaciones" value={dt!.numeroGrabaciones} />
                  <Campo label="Duración total" value={dt!.duracionTotalGrabaciones} />
                </div>
                {(dt!.integrantesEquipo?.length ?? 0) > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Integrantes del equipo</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      {dt!.integrantesEquipo!.map((intg, i) => (
                        <span key={i} className="badge" style={{ background: '#F3F4F6', color: 'var(--color-text-secondary)' }}>{intg}</span>
                      ))}
                    </div>
                  </div>
                )}
                {dt!.comentariosFinales && (
                  <div style={{ marginTop: 14 }}>
                    <Campo label="Comentarios finales" value={dt!.comentariosFinales} />
                  </div>
                )}
              </div>
            )}
            {hayAval && (
              <div style={{ paddingTop: hayDT ? 16 : 0, borderTop: hayDT ? '1px solid var(--color-border)' : 'none' }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--color-text-secondary)' }}>Aval Comunitario</h3>
                <Campo label="Autoridad local que avala" value={av!.autoridad} />
                {(av!.participantes?.length ?? 0) > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Participantes</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                      {av!.participantes!.map((p, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, padding: '6px 10px', background: '#F9FAFB', borderRadius: 4 }}>
                          <span style={{ fontSize: 13 }}>{p.nombre}</span>
                          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{p.cargo}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate('/expedientes')}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700, flex: 1 }}>{expediente.nombreLugar}</h1>
        <Badge estado={expediente.estado} />
        <div style={{ flex: 1 }} />
        {!esAdmin && (
          <button className="btn btn-secondary" onClick={() => navigate(`/expedientes/${id}/editar`)}>
            <span className="material-icons" style={{ fontSize: 14 }}>edit</span>
            Editar
          </button>
        )}
        {esCreadorActual && (
          <button className="btn btn-danger" onClick={() => setConfirmarEliminar(true)}>
            <span className="material-icons" style={{ fontSize: 14 }}>delete</span>
            Eliminar
          </button>
        )}
      </div>

      <div className="tabs">
        {TABS.map((tab, i) => (
          <button key={tab} className={`tab-btn${tabActiva === i ? ' active' : ''}`} onClick={() => setTabActiva(i)}>
            {tab}
          </button>
        ))}
      </div>

      <div className="card">
        {renderTab()}
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        {esAdmin && expediente.estado === 'Completo' && (
          <button className="btn btn-secondary" onClick={handleRegresarBorrador} disabled={cambiandoEstado}>
            {cambiandoEstado ? <span className="spinner" style={{ width: 14, height: 14 }} /> : null}
            <span className="material-icons" style={{ fontSize: 14 }}>undo</span>
            Regresar a Borrador
          </button>
        )}
        {esAdmin && expediente.estado === 'Completo' && !expediente.publicado && (
          <button className="btn btn-primary" onClick={handlePublicar} disabled={publicando}>
            {publicando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <span className="material-icons" style={{ fontSize: 14 }}>publish</span>}
            Publicar en Portal
          </button>
        )}
        {esAdmin && expediente.publicado && (
          <button className="btn btn-secondary" onClick={handleDespublicar} disabled={publicando}>
            {publicando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <span className="material-icons" style={{ fontSize: 14 }}>unpublished</span>}
            Despublicar
          </button>
        )}
      </div>

      {confirmarEliminar && (
        <Modal titulo="Confirmar Eliminación" onCerrar={() => setConfirmarEliminar(false)}>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24, fontSize: 14 }}>
            ¿Estás seguro de que deseas eliminar el expediente <strong>{expediente.nombreLugar}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setConfirmarEliminar(false)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleEliminar} disabled={eliminando}>
              {eliminando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : null}
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
