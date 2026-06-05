import { useState, useRef, FormEvent, useEffect } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

interface InitialDatosTecnicos {
  fechaLevantamiento?: string | Date;
  horaInicio?: string;
  horaFin?: string;
  numeroFotografias?: number | null;
  fotoArchivoDesde?: string | null;
  fotoArchivoHasta?: string | null;
  numeroGrabaciones?: number | null;
  grabacionArchivoDesde?: string | null;
  grabacionArchivoHasta?: string | null;
  duracionTotalGrabaciones?: string | null;
  numeroGeorreferencias?: number | null;
  geoArchivoDesde?: string | null;
  geoArchivoHasta?: string | null;
  integrantesEquipo?: string[];
  comentariosFinales?: string | null;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { datosTecnicos?: InitialDatosTecnicos };
}

interface ArchivoNuevo {
  file: File;
  nombre: string;
  tipo: 'imagen' | 'video';
}

const MAX_IMAGENES = 20;
const MAX_VIDEOS = 10;
const MAX_IMG_MB = 10;
const MAX_VIDEO_MB = 100;

function toDateStr(val?: string | Date | null): string {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().split('T')[0];
  return String(val).split('T')[0];
}

export default function SeccionTecnicos({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const dt = initialData?.datosTecnicos;
  const [form, setForm] = useState({
    fechaLevantamiento: toDateStr(dt?.fechaLevantamiento),
    horaInicio: dt?.horaInicio ?? '',
    horaFin: dt?.horaFin ?? '',
    numeroFotografias: dt?.numeroFotografias != null ? String(dt.numeroFotografias) : '',
    fotoArchivoDesde: dt?.fotoArchivoDesde ?? '',
    fotoArchivoHasta: dt?.fotoArchivoHasta ?? '',
    numeroGrabaciones: dt?.numeroGrabaciones != null ? String(dt.numeroGrabaciones) : '',
    grabacionArchivoDesde: dt?.grabacionArchivoDesde ?? '',
    grabacionArchivoHasta: dt?.grabacionArchivoHasta ?? '',
    duracion: dt?.duracionTotalGrabaciones ?? '',
    numeroGeorreferencias: dt?.numeroGeorreferencias != null ? String(dt.numeroGeorreferencias) : '',
    geoArchivoDesde: dt?.geoArchivoDesde ?? '',
    geoArchivoHasta: dt?.geoArchivoHasta ?? '',
    integrantes: dt?.integrantesEquipo?.join(', ') ?? '',
    comentariosFinales: dt?.comentariosFinales ?? '',
  });
  const [archivosNuevos, setArchivosNuevos] = useState<ArchivoNuevo[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState('');

  const dtRef = initialData?.datosTecnicos;
  useEffect(() => {
    if (!dtRef) return;
    setForm({
      fechaLevantamiento: toDateStr(dtRef.fechaLevantamiento),
      horaInicio: dtRef.horaInicio ?? '',
      horaFin: dtRef.horaFin ?? '',
      numeroFotografias: dtRef.numeroFotografias != null ? String(dtRef.numeroFotografias) : '',
      fotoArchivoDesde: dtRef.fotoArchivoDesde ?? '',
      fotoArchivoHasta: dtRef.fotoArchivoHasta ?? '',
      numeroGrabaciones: dtRef.numeroGrabaciones != null ? String(dtRef.numeroGrabaciones) : '',
      grabacionArchivoDesde: dtRef.grabacionArchivoDesde ?? '',
      grabacionArchivoHasta: dtRef.grabacionArchivoHasta ?? '',
      duracion: dtRef.duracionTotalGrabaciones ?? '',
      numeroGeorreferencias: dtRef.numeroGeorreferencias != null ? String(dtRef.numeroGeorreferencias) : '',
      geoArchivoDesde: dtRef.geoArchivoDesde ?? '',
      geoArchivoHasta: dtRef.geoArchivoHasta ?? '',
      integrantes: dtRef.integrantesEquipo?.join(', ') ?? '',
      comentariosFinales: dtRef.comentariosFinales ?? '',
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dtRef]);
  const [errorMedia, setErrorMedia] = useState('');
  const inputImgRef = useRef<HTMLInputElement>(null);
  const inputVideoRef = useRef<HTMLInputElement>(null);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const imagenes = archivosNuevos.filter((a) => a.tipo === 'imagen');
  const videos = archivosNuevos.filter((a) => a.tipo === 'video');

  const handleSeleccionarImgs = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const archivos = Array.from(e.target.files);
    const errores: string[] = [];
    const validos: ArchivoNuevo[] = [];
    for (const f of archivos) {
      if (imagenes.length + validos.length >= MAX_IMAGENES) { errores.push(`Máximo ${MAX_IMAGENES} imágenes.`); break; }
      if (f.size > MAX_IMG_MB * 1024 * 1024) { errores.push(`"${f.name}" supera ${MAX_IMG_MB} MB.`); continue; }
      validos.push({ file: f, nombre: f.name, tipo: 'imagen' });
    }
    if (errores.length) setErrorMedia(errores.join(' ')); else setErrorMedia('');
    setArchivosNuevos((p) => [...p, ...validos]);
    e.target.value = '';
  };

  const handleSeleccionarVideos = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const archivos = Array.from(e.target.files);
    const errores: string[] = [];
    const validos: ArchivoNuevo[] = [];
    for (const f of archivos) {
      if (videos.length + validos.length >= MAX_VIDEOS) { errores.push(`Máximo ${MAX_VIDEOS} videos.`); break; }
      if (f.size > MAX_VIDEO_MB * 1024 * 1024) { errores.push(`"${f.name}" supera ${MAX_VIDEO_MB} MB.`); continue; }
      validos.push({ file: f, nombre: f.name, tipo: 'video' });
    }
    if (errores.length) setErrorMedia(errores.join(' ')); else setErrorMedia('');
    setArchivosNuevos((p) => [...p, ...validos]);
    e.target.value = '';
  };

  const quitarArchivo = (i: number) =>
    setArchivosNuevos((p) => p.filter((_, idx) => idx !== i));

  const renombrarArchivo = (i: number, nombre: string) =>
    setArchivosNuevos((p) => p.map((a, idx) => idx === i ? { ...a, nombre } : a));

  const buildPayload = () => ({
    ...(form.fechaLevantamiento && { fechaLevantamiento: form.fechaLevantamiento }),
    ...(form.horaInicio && { horaInicio: form.horaInicio }),
    ...(form.horaFin && { horaFin: form.horaFin }),
    ...(form.numeroFotografias && { numeroFotografias: Number(form.numeroFotografias) }),
    ...(form.fotoArchivoDesde && { fotoArchivoDesde: form.fotoArchivoDesde }),
    ...(form.fotoArchivoHasta && { fotoArchivoHasta: form.fotoArchivoHasta }),
    ...(form.numeroGrabaciones && { numeroGrabaciones: Number(form.numeroGrabaciones) }),
    ...(form.grabacionArchivoDesde && { grabacionArchivoDesde: form.grabacionArchivoDesde }),
    ...(form.grabacionArchivoHasta && { grabacionArchivoHasta: form.grabacionArchivoHasta }),
    ...(form.duracion && { duracionTotalGrabaciones: form.duracion }),
    ...(form.numeroGeorreferencias && { numeroGeorreferencias: Number(form.numeroGeorreferencias) }),
    ...(form.geoArchivoDesde && { geoArchivoDesde: form.geoArchivoDesde }),
    ...(form.geoArchivoHasta && { geoArchivoHasta: form.geoArchivoHasta }),
    integrantesEquipo: form.integrantes ? form.integrantes.split(',').map((s) => s.trim()).filter(Boolean) : [],
    ...(form.comentariosFinales && { comentariosFinales: form.comentariosFinales }),
  });

  const guardarDatos = async (): Promise<boolean> => {
    try {
      await expedientesApi.editarDatosTecnicos(expedienteId, buildPayload());
      setErrorGuardado('');
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.mensaje ?? err?.response?.data?.message;
      if (status === 422) {
        setErrorGuardado(`No se puede guardar: ${msg ?? 'el expediente no está en estado Borrador'}. Usa "Regresar a Borrador" desde la pantalla de edición.`);
      } else {
        setErrorGuardado('Error al guardar los datos técnicos. Intenta de nuevo.');
      }
      return false;
    }
    if (archivosNuevos.length > 0) {
      const files = archivosNuevos.map(({ file, nombre }) => new File([file], nombre, { type: file.type }));
      await expedientesApi.cargarMultimedia(expedienteId, files).catch(() => null);
    }
    return true;
  };

  const handleAnteriorConGuardado = async () => {
    await guardarDatos();
    onAnterior();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const ok = await guardarDatos();
    setGuardando(false);
    if (ok) onSiguiente();
  };

  const TagArchivo = ({ a, idx }: { a: ArchivoNuevo; idx: number }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: '#F9FAFB', borderRadius: 6 }}>
      <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>
        {a.tipo === 'imagen' ? 'image' : 'videocam'}
      </span>
      <input
        className="input"
        style={{ flex: 1, fontSize: 12 }}
        value={a.nombre}
        onChange={(e) => renombrarArchivo(idx, e.target.value)}
        placeholder="Nombre del archivo"
      />
      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
        {(a.file.size / 1024 / 1024).toFixed(1)} MB
      </span>
      <button type="button" className="btn btn-ghost" style={{ padding: '2px 6px' }} onClick={() => quitarArchivo(idx)}>
        <span className="material-icons" style={{ fontSize: 14, color: 'var(--color-danger)' }}>close</span>
      </button>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>7. Información Técnica del Levantamiento</h2>

      {errorGuardado && (
        <div className="alert alert-error">
          <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
          {errorGuardado}
        </div>
      )}

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Datos del levantamiento</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
          <div className="field">
            <label>Fecha<span className="required">*</span></label>
            <input className="input" type="date" value={form.fechaLevantamiento} onChange={(e) => set('fechaLevantamiento', e.target.value)} required />
          </div>
          <div className="field">
            <label>Hora inicio</label>
            <input className="input" type="time" value={form.horaInicio} onChange={(e) => set('horaInicio', e.target.value)} />
          </div>
          <div className="field">
            <label>Hora fin</label>
            <input className="input" type="time" value={form.horaFin} onChange={(e) => set('horaFin', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginTop: 12 }}>
          <div className="field"><label>Fotografías realizadas</label><input className="input" type="number" value={form.numeroFotografias} onChange={(e) => set('numeroFotografias', e.target.value)} /></div>
          <div className="field"><label>Del archivo</label><input className="input" placeholder="No. inicial" value={form.fotoArchivoDesde} onChange={(e) => set('fotoArchivoDesde', e.target.value)} /></div>
          <div className="field"><label>Al archivo</label><input className="input" placeholder="No. final" value={form.fotoArchivoHasta} onChange={(e) => set('fotoArchivoHasta', e.target.value)} /></div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginTop: 12 }}>
          <div className="field"><label>Grabaciones realizadas</label><input className="input" type="number" value={form.numeroGrabaciones} onChange={(e) => set('numeroGrabaciones', e.target.value)} /></div>
          <div className="field"><label>Del archivo</label><input className="input" placeholder="No. inicial" value={form.grabacionArchivoDesde} onChange={(e) => set('grabacionArchivoDesde', e.target.value)} /></div>
          <div className="field"><label>Al archivo</label><input className="input" placeholder="No. final" value={form.grabacionArchivoHasta} onChange={(e) => set('grabacionArchivoHasta', e.target.value)} /></div>
          <div className="field"><label>Duración total (hrs)</label><input className="input" value={form.duracion} onChange={(e) => set('duracion', e.target.value)} /></div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginTop: 12 }}>
          <div className="field"><label>Georreferencias realizadas</label><input className="input" type="number" value={form.numeroGeorreferencias} onChange={(e) => set('numeroGeorreferencias', e.target.value)} /></div>
          <div className="field"><label>Del archivo</label><input className="input" placeholder="No. inicial" value={form.geoArchivoDesde} onChange={(e) => set('geoArchivoDesde', e.target.value)} /></div>
          <div className="field"><label>Al archivo</label><input className="input" placeholder="No. final" value={form.geoArchivoHasta} onChange={(e) => set('geoArchivoHasta', e.target.value)} /></div>
        </div>

        <div className="field" style={{ marginTop: 12 }}>
          <label>Integrantes del equipo de levantamiento</label>
          <textarea className="textarea" style={{ minHeight: 60 }} placeholder="Separados por coma" value={form.integrantes} onChange={(e) => set('integrantes', e.target.value)} />
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Comentario u observaciones finales</label>
          <textarea className="textarea" style={{ minHeight: 70 }} value={form.comentariosFinales} onChange={(e) => set('comentariosFinales', e.target.value)} />
        </div>
      </div>

      {/* Archivos existentes */}
      <GestorArchivosExistentes expedienteId={expedienteId} seccion={null} label="Archivos multimedia del levantamiento" />

      {/* Imágenes nuevas */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>
            Fotografías ({imagenes.length}/{MAX_IMAGENES})
          </h3>
          {imagenes.length < MAX_IMAGENES && (
            <>
              <input ref={inputImgRef} type="file" accept="image/jpeg,image/png" multiple hidden onChange={handleSeleccionarImgs} />
              <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => inputImgRef.current?.click()}>
                <span className="material-icons" style={{ fontSize: 14 }}>add_photo_alternate</span>
                Agregar
              </button>
            </>
          )}
        </div>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>
          Formatos: JPG, PNG — Máx. {MAX_IMG_MB} MB cada una.
        </p>
        {imagenes.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {archivosNuevos.map((a, idx) => a.tipo === 'imagen' ? <TagArchivo key={idx} a={a} idx={idx} /> : null)}
          </div>
        )}
      </div>

      {/* Videos nuevos */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>
            Videos ({videos.length}/{MAX_VIDEOS})
          </h3>
          {videos.length < MAX_VIDEOS && (
            <>
              <input ref={inputVideoRef} type="file" accept="video/mp4" multiple hidden onChange={handleSeleccionarVideos} />
              <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => inputVideoRef.current?.click()}>
                <span className="material-icons" style={{ fontSize: 14 }}>video_call</span>
                Agregar
              </button>
            </>
          )}
        </div>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>
          Formato: MP4 — Máx. {MAX_VIDEO_MB} MB cada uno.
        </p>
        {videos.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {archivosNuevos.map((a, idx) => a.tipo === 'video' ? <TagArchivo key={idx} a={a} idx={idx} /> : null)}
          </div>
        )}
      </div>

      {errorMedia && (
        <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{errorMedia}</p>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Aval Comunitario
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
