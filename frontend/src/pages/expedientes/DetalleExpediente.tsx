import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import client from '../../api/client';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import type { Expediente } from '../../types';

const TABS = [
  'Datos Generales',
  'Ubicación',
  'Historia Oral',
  'Elementos',
  'Cartografía',
  'Conservación',
  'Técnicos / Aval',
  'Ficha Técnica',
];

function useSecureUrl(url: string): string {
  const [blobUrl, setBlobUrl] = useState('');
  useEffect(() => {
    if (!url) return;
    let objectUrl = '';
    client.get(url, { responseType: 'blob' })
      .then((r) => { objectUrl = URL.createObjectURL(r.data); setBlobUrl(objectUrl); })
      .catch(() => {});
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url]);
  return blobUrl;
}

function SecureImg({ src, alt, style }: { src: string; alt: string; style?: React.CSSProperties }) {
  const blobUrl = useSecureUrl(src);
  if (!blobUrl) return (
    <div style={{ ...style, background: '#222', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="material-icons" style={{ color: '#555', fontSize: 28 }}>image</span>
    </div>
  );
  return <img src={blobUrl} alt={alt} style={style} />;
}

function SecureVideo({ src, style }: { src: string; style?: React.CSSProperties }) {
  const blobUrl = useSecureUrl(src);
  if (!blobUrl) return (
    <div style={{ ...style, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span className="spinner" style={{ width: 24, height: 24 }} />
    </div>
  );
  return <video controls src={blobUrl} style={style} />;
}

function SecureAudio({ src, style }: { src: string; style?: React.CSSProperties }) {
  const blobUrl = useSecureUrl(src);
  if (!blobUrl) return null;
  return <audio controls src={blobUrl} style={style} />;
}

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
    numeroFotografias?: number | null; fotoArchivoDesde?: string | null; fotoArchivoHasta?: string | null;
    numeroGrabaciones?: number | null; grabacionArchivoDesde?: string | null; grabacionArchivoHasta?: string | null;
    duracionTotalGrabaciones?: string | null;
    numeroGeorreferencias?: number | null; geoArchivoDesde?: string | null; geoArchivoHasta?: string | null;
    integrantesEquipo?: string[]; comentariosFinales?: string | null;
  } | null;
  aval?: { autoridad?: string; participantes?: Array<{ nombre: string; cargo: string }> } | null;
  ubicacion?: {
    estado?: string | null; municipio?: string | null; localidad?: string | null;
    tipoPropiedad?: string | null; pobladosProximos?: string | null;
    tipoGeorreferencia?: string | null; puntoReferenciaGps?: string | null;
    latDecimal?: number | null; lngDecimal?: number | null;
    latGMS?: string | null; lngGMS?: string | null;
    altura?: number | null; area?: number | null; utm?: string | null;
    puntosPoligonal?: Array<{ puntoReferencia: string; utm: string; margenError?: number; altura?: number }>;
  } | null;
}

interface ArchivoMeta {
  id: string; nombre: string; mimeType: string; tipo: string; seccion: string | null; tamanoBytes: number;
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

interface PanelProps {
  archivos: ArchivoMeta[];
  expedienteId: string;
  titulo: string;
  accept?: string;
  seccion?: string;
  puedeEditar: boolean;
  onActualizar: () => void;
}

function PanelMultimedia({ archivos, expedienteId, titulo, accept, seccion, puedeEditar, onActualizar }: PanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [errorSubida, setErrorSubida] = useState('');
  const [idx, setIdx] = useState(0);
  const [eliminando, setEliminando] = useState<string | null>(null);

  const actual = archivos[Math.min(idx, archivos.length - 1)];
  const url = actual ? `/expedientes/${expedienteId}/multimedia/${actual.id}` : '';

  const handleSubir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setSubiendo(true);
    setErrorSubida('');
    try {
      await expedientesApi.cargarMultimedia(expedienteId, files, seccion);
      onActualizar();
      setIdx(0);
    } catch {
      setErrorSubida('Error al subir archivos. Verifica tamaño y formato.');
    } finally {
      setSubiendo(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleEliminar = async (archivoId: string) => {
    setEliminando(archivoId);
    try {
      await expedientesApi.eliminarMultimedia(expedienteId, archivoId);
      onActualizar();
      setIdx(Math.max(0, idx - 1));
    } catch { } finally { setEliminando(null); }
  };

  return (
    <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {titulo} ({archivos.length})
        </span>
        {puedeEditar && (
          <>
            <input ref={inputRef} type="file" multiple accept={accept} style={{ display: 'none' }} onChange={handleSubir} />
            <button className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 10px' }}
              onClick={() => inputRef.current?.click()} disabled={subiendo}>
              {subiendo
                ? <span className="spinner" style={{ width: 12, height: 12 }} />
                : <span className="material-icons" style={{ fontSize: 14, verticalAlign: 'middle' }}>upload</span>}
              {subiendo ? ' Subiendo…' : ' Subir archivos'}
            </button>
          </>
        )}
      </div>
      {errorSubida && <p style={{ color: 'var(--color-danger)', fontSize: 12, marginBottom: 8 }}>{errorSubida}</p>}

      {archivos.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center', padding: '16px 0' }}>
          Sin archivos. {puedeEditar ? 'Usa el botón "Subir archivos" para agregar.' : ''}
        </p>
      ) : (
        <>
          <div style={{ position: 'relative', background: '#111', borderRadius: 8, overflow: 'hidden', minHeight: actual.mimeType.startsWith('audio/') ? 80 : 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {actual.mimeType.startsWith('video/') && <SecureVideo key={actual.id} src={url} style={{ maxWidth: '100%', maxHeight: 380, objectFit: 'contain' }} />}
            {actual.mimeType.startsWith('audio/') && <SecureAudio key={actual.id} src={url} style={{ width: '90%' }} />}
            {!actual.mimeType.startsWith('video/') && !actual.mimeType.startsWith('audio/') && <SecureImg key={actual.id} src={url} alt={actual.nombre} style={{ maxWidth: '100%', maxHeight: 380, objectFit: 'contain' }} />}
            {archivos.length > 1 && !actual.mimeType.startsWith('audio/') && (
              <>
                <button onClick={() => setIdx((idx - 1 + archivos.length) % archivos.length)}
                  style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="material-icons">chevron_left</span>
                </button>
                <button onClick={() => setIdx((idx + 1) % archivos.length)}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="material-icons">chevron_right</span>
                </button>
              </>
            )}
            {puedeEditar && (
              <button onClick={() => handleEliminar(actual.id)} disabled={eliminando === actual.id}
                style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(220,38,38,0.85)', border: 'none', borderRadius: '50%', width: 30, height: 30, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {eliminando === actual.id ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <span className="material-icons" style={{ fontSize: 16 }}>delete</span>}
              </button>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 4 }}>
            {actual.nombre}{archivos.length > 1 ? ` — ${Math.min(idx, archivos.length - 1) + 1}/${archivos.length}` : ''}
          </div>
          {archivos.length > 1 && (
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 8, paddingBottom: 2 }}>
              {archivos.map((a, i) => {
                const thumbUrl = `/expedientes/${expedienteId}/multimedia/${a.id}`;
                return (
                  <div key={a.id} onClick={() => setIdx(i)}
                    style={{ flexShrink: 0, width: 64, height: 48, borderRadius: 5, overflow: 'hidden', cursor: 'pointer', border: i === idx ? '2px solid var(--color-primary)' : '2px solid transparent', background: '#222', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {a.mimeType.startsWith('video/') && <span className="material-icons" style={{ color: '#fff', fontSize: 22 }}>videocam</span>}
                    {a.mimeType.startsWith('audio/') && <span className="material-icons" style={{ color: '#fff', fontSize: 22 }}>music_note</span>}
                    {!a.mimeType.startsWith('video/') && !a.mimeType.startsWith('audio/') && <SecureImg src={thumbUrl} alt={a.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TabFichaPDF({ expedienteId, puedeEditar, onSubir }: { expedienteId: string; puedeEditar: boolean; onSubir?: () => void }) {
  const [blobUrl, setBlobUrl] = useState('');
  const [estado, setEstado] = useState<'cargando' | 'ok' | 'no_encontrada'>('cargando');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let objectUrl = '';
    client.get(`/expedientes/${expedienteId}/ficha-pdf`, { responseType: 'blob' })
      .then((r) => { objectUrl = URL.createObjectURL(r.data); setBlobUrl(objectUrl); setEstado('ok'); })
      .catch(() => setEstado('no_encontrada'));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [expedienteId]);

  const handleSubirPDF = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await expedientesApi.cargarFichaPDF(expedienteId, file);
      setEstado('cargando');
      setTimeout(() => window.location.reload(), 500);
    } catch { }
  };

  if (estado === 'cargando') return <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;

  if (estado === 'no_encontrada') return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '24px 0' }}>
      <EmptyState mensaje="No se ha cargado la ficha técnica PDF." />
      {puedeEditar && (
        <>
          <input ref={inputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleSubirPDF} />
          <button className="btn btn-primary" onClick={() => inputRef.current?.click()}>
            <span className="material-icons" style={{ fontSize: 14 }}>upload</span>
            Cargar Ficha PDF
          </button>
        </>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        {puedeEditar && (
          <>
            <input ref={inputRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleSubirPDF} />
            <button className="btn btn-secondary" style={{ fontSize: 13 }} onClick={() => inputRef.current?.click()}>
              <span className="material-icons" style={{ fontSize: 16 }}>upload</span>
              Reemplazar PDF
            </button>
          </>
        )}
        <a href={blobUrl} download="ficha-tecnica.pdf" className="btn btn-secondary" style={{ fontSize: 13 }}>
          <span className="material-icons" style={{ fontSize: 16 }}>download</span>
          Descargar PDF
        </a>
      </div>
      <iframe src={blobUrl} style={{ width: '100%', height: 600, border: '1px solid var(--color-border)', borderRadius: 8 }} title="Ficha Técnica PDF" />
    </div>
  );
}

export default function DetalleExpediente() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const esAdmin = usuario?.rol === 'Administrador';
  const puedeEditar = !esAdmin && (usuario?.rol === 'Investigador' || usuario?.rol === 'AutoridadIndigena');
  const puedePublicar = puedeEditar;

  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [secciones, setSecciones] = useState<Secciones>({});
  const [multimedia, setMultimedia] = useState<ArchivoMeta[]>([]);
  const [tabActiva, setTabActiva] = useState(0);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [publicando, setPublicando] = useState(false);

  const recargarMultimedia = () => {
    if (id) expedientesApi.listarMultimedia(id).then(setMultimedia).catch(() => setMultimedia([]));
  };

  useEffect(() => {
    if (!id) return;
    expedientesApi.obtener(id).then(setExpediente).catch(() => navigate(esAdmin ? '/dashboard' : '/expedientes'));
    expedientesApi.obtenerSecciones(id).then(setSecciones).catch(() => setSecciones({}));
    recargarMultimedia();
  }, [id]);

  const fotos = multimedia.filter((a) => a.tipo !== 'ficha_pdf' && a.seccion !== 'ubicacion' && a.seccion !== 'croquis' && a.seccion !== 'historiaOral' && a.seccion !== 'conservacion' && (a.mimeType.startsWith('image/') || a.tipo === 'foto'));
  const croquis = multimedia.filter((a) => a.seccion === 'croquis' || a.seccion === 'ubicacion');
  const audiosVideos = multimedia.filter((a) => a.seccion === 'historiaOral');
  const fotosConservacion = multimedia.filter((a) => a.seccion === 'conservacion');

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

  if (!expediente) {
    return <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  const renderTab = () => {
    switch (tabActiva) {
      case 0:
        return (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <Campo label="Nombre del Lugar" value={expediente.nombreLugar} />
              <Campo label="Pueblo Originario" value={expediente.puebloOriginario} />
              <Campo label="Comunidad" value={expediente.comunidad} />
              <Campo label="Núcleo Agrario / Ejido / Localidad" value={(expediente as any).nucleoAgrario} />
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
            <PanelMultimedia archivos={fotos} expedienteId={id!} titulo="Fotografías del sitio"
              accept="image/*" seccion="general" puedeEditar={puedeEditar} onActualizar={recargarMultimedia} />
          </div>
        );

      case 1: {
        const ub = secciones.ubicacion;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {!ub ? (
              <EmptyState mensaje="Sin datos de ubicación registrados. Completar en el formulario de edición." />
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  <Campo label="Estado" value={ub.estado} />
                  <Campo label="Municipio" value={ub.municipio} />
                  <Campo label="Localidad" value={ub.localidad} />
                  <Campo label="Tipo de propiedad" value={ub.tipoPropiedad} />
                  <Campo label="Poblados próximos" value={ub.pobladosProximos} />
                  <Campo label="Tipo de georreferencia" value={ub.tipoGeorreferencia} />
                  <Campo label="Punto de referencia GPS" value={(ub as any).puntoReferenciaGps} />
                </div>
                {(ub.latDecimal || ub.lngDecimal || ub.latGMS || ub.altura) && (
                  <div style={{ paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 12 }}>Coordenadas</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
                      <Campo label="Latitud (decimal)" value={ub.latDecimal} />
                      <Campo label="Longitud (decimal)" value={ub.lngDecimal} />
                      <Campo label="Latitud GMS" value={ub.latGMS} />
                      <Campo label="Longitud GMS" value={ub.lngGMS} />
                      <Campo label="Altura (m)" value={ub.altura} />
                      <Campo label="Área (m²)" value={ub.area} />
                      <Campo label="UTM" value={ub.utm} />
                    </div>
                  </div>
                )}
                {(ub.puntosPoligonal?.length ?? 0) > 0 && (
                  <div style={{ paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 10 }}>Puntos poligonales</span>
                    {ub.puntosPoligonal!.map((pt, i) => (
                      <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, padding: '8px 10px', background: '#F9FAFB', borderRadius: 6, marginBottom: 6 }}>
                        <Campo label="Punto" value={pt.puntoReferencia} />
                        <Campo label="UTM" value={pt.utm} />
                        <Campo label="Margen error" value={pt.margenError} />
                        <Campo label="Altura (m)" value={pt.altura} />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        );
      }

      case 2: {
        const h = secciones.historiaOral;
        const sinTexto = !h || (!h.historiaRelatos && !h.informantes?.length && !h.rituales?.length);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {sinTexto ? (
              <EmptyState mensaje="Sin datos de historia oral registrados. Completar en el formulario de edición." />
            ) : (
              <>
                {h!.historiaRelatos && (
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Relato histórico</span>
                    <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 6, whiteSpace: 'pre-wrap' }}>{h!.historiaRelatos}</p>
                  </div>
                )}
                {(h!.informantes?.length ?? 0) > 0 && (
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Informantes ({h!.informantes!.length})</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                      {h!.informantes!.map((inf, i) => (
                        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '8px 12px', background: '#F9FAFB', borderRadius: 6 }}>
                          <Campo label="Nombre" value={inf.nombre} />
                          <Campo label="Procedencia" value={inf.procedencia} />
                          <Campo label="Cargo / Rol" value={inf.cargoRol} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(h!.rituales?.length ?? 0) > 0 && (
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Rituales y prácticas ({h!.rituales!.length})</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                      {h!.rituales!.map((rit, i) => (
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
              </>
            )}
            <PanelMultimedia archivos={audiosVideos} expedienteId={id!} titulo="Grabaciones de audio y video"
              accept="audio/*,video/*" seccion="historiaOral" puedeEditar={puedeEditar} onActualizar={recargarMultimedia} />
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
                  <Campo label="Ancestro / Deidad / Santo" value={el.ancestroDeidad} />
                  <Campo label="Uso del lugar" value={el.usoLugar} />
                </div>
                {el.caracteristicas && <div style={{ marginTop: 8 }}><Campo label="Características del lugar" value={el.caracteristicas} /></div>}
                {el.elementosLugar && <div style={{ marginTop: 8 }}><Campo label="Elementos del lugar" value={el.elementosLugar} /></div>}
                {(el.largoM || el.anchoM || el.altoM || el.perimetroM) && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, paddingTop: 8, borderTop: '1px solid var(--color-border)', marginTop: 8 }}>
                    <Campo label="Largo (m)" value={el.largoM} />
                    <Campo label="Ancho (m)" value={el.anchoM} />
                    <Campo label="Alto (m)" value={el.altoM} />
                    <Campo label="Perímetro (m)" value={el.perimetroM} />
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      }

      case 4:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
              Croquis / representación de informante y/o portador cultural
            </p>
            <PanelMultimedia archivos={croquis} expedienteId={id!} titulo="Croquis del lugar"
              accept="image/*" seccion="croquis" puedeEditar={puedeEditar} onActualizar={recargarMultimedia} />
          </div>
        );

      case 5: {
        const c = secciones.conservacion;
        const danos = c?.danosHumanos || c?.danosNaturales;
        const riesgos = c?.riesgosHumanos || c?.riesgosNaturales;
        if (!danos && !riesgos) return <EmptyState mensaje="Sin datos de conservación registrados. Completar en el formulario de edición." />;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {danos && (
              <div className="card">
                <Campo label="Daños (humanos o naturales)" value={danos} />
              </div>
            )}
            {riesgos && (
              <div className="card">
                <Campo label="Riesgos (humanos o naturales)" value={riesgos} />
              </div>
            )}
            <PanelMultimedia archivos={fotosConservacion} expedienteId={id!} titulo="Evidencias fotográficas"
              accept="image/*" seccion="conservacion" puedeEditar={puedeEditar} onActualizar={recargarMultimedia} />
          </div>
        );
      }

      case 6: {
        const dt = secciones.datosTecnicos;
        const av = secciones.aval;
        const hayDT = dt && (dt.fechaLevantamiento || dt.horaInicio || dt.integrantesEquipo?.length);
        const hayAval = av && (av.autoridad || (av.participantes?.length ?? 0) > 0);
        if (!hayDT && !hayAval) return <EmptyState mensaje="Sin datos técnicos ni aval registrados. Completar en el formulario de edición." />;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {hayDT && (
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--color-text-secondary)' }}>Datos del levantamiento</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  {dt!.fechaLevantamiento && <Campo label="Fecha" value={new Date(dt!.fechaLevantamiento as string).toLocaleDateString('es-MX')} />}
                  <Campo label="Hora inicio" value={dt!.horaInicio} />
                  <Campo label="Hora fin" value={dt!.horaFin} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 12 }}>
                  <Campo label="No. fotografías" value={dt!.numeroFotografias} />
                  <Campo label="Del archivo" value={(dt as any).fotoArchivoDesde} />
                  <Campo label="Al archivo" value={(dt as any).fotoArchivoHasta} />
                  <Campo label="No. grabaciones" value={dt!.numeroGrabaciones} />
                  <Campo label="Del archivo" value={(dt as any).grabacionArchivoDesde} />
                  <Campo label="Al archivo" value={(dt as any).grabacionArchivoHasta} />
                  <Campo label="Duración total" value={dt!.duracionTotalGrabaciones} />
                  <Campo label="No. georreferencias" value={(dt as any).numeroGeorreferencias} />
                  <Campo label="Del archivo" value={(dt as any).geoArchivoDesde} />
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
                {dt!.comentariosFinales && <div style={{ marginTop: 14 }}><Campo label="Comentarios finales" value={dt!.comentariosFinales} /></div>}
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

      case 7:
        return <TabFichaPDF expedienteId={id!} puedeEditar={puedeEditar} />;

      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate(esAdmin ? '/dashboard' : '/expedientes')}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700, flex: 1 }}>{expediente.nombreLugar}</h1>
        <Badge estado={expediente.estado} />
        {expediente.publicado && (
          <span className="badge" style={{ background: '#D1FAE5', color: '#065F46' }}>
            <span className="material-icons" style={{ fontSize: 12, verticalAlign: 'middle' }}>public</span> Publicado
          </span>
        )}
        <div style={{ flex: 1 }} />
        {puedeEditar && (
          <button className="btn btn-secondary" onClick={() => navigate(`/expedientes/${id}/editar`)}>
            <span className="material-icons" style={{ fontSize: 14 }}>edit</span>
            Editar
          </button>
        )}
        {puedeEditar && usuario?.id === expediente.investigadorId && (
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

      {puedePublicar && (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          {!expediente.publicado && (
            <button className="btn btn-primary" onClick={handlePublicar} disabled={publicando}>
              {publicando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <span className="material-icons" style={{ fontSize: 14 }}>publish</span>}
              Publicar en Portal
            </button>
          )}
          {expediente.publicado && (
            <button className="btn btn-secondary" onClick={handleDespublicar} disabled={publicando}>
              {publicando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <span className="material-icons" style={{ fontSize: 14 }}>unpublished</span>}
              Despublicar
            </button>
          )}
        </div>
      )}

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
