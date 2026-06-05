import { useState, FormEvent, useRef } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

const TIPOS_RITUAL = ['peregrinacion', 'fiesta', 'ceremonia', 'rito', 'ofrenda', 'recoleccion', 'caceria', 'campamentos', 'otro'] as const;
const MAX_CHARS = 20000;

const MIME_POR_EXT: Record<string, string> = {
  mp4: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime',
  avi: 'video/x-msvideo', mkv: 'video/x-matroska', wmv: 'video/x-ms-wmv',
  mpg: 'video/mpeg', mpeg: 'video/mpeg', '3gp': 'video/3gpp',
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/x-m4a', aac: 'audio/aac',
  ogg: 'audio/ogg', flac: 'audio/flac',
};
const MAX_VIDEO_MB = 100;
const MAX_AUDIO_MB = 500;

interface ArchivoEnCola {
  localId: string;
  file: File;
  nombre: string;
  estado: 'subiendo' | 'subido' | 'error';
  progreso: number;
  backendId?: string;
  errorMsg?: string;
}

interface Informante {
  nombre: string;
  procedencia: string;
  cargoRol: string;
}

interface Ritual {
  tipo: typeof TIPOS_RITUAL[number] | '';
  tipoPersonalizado: string;
  nombre: string;
  temporalidad: string;
  descripcion: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: {
    historiaRelatos?: string | null;
    informantes?: Array<{ nombre: string; procedencia?: string; cargoRol?: string }>;
    rituales?: Array<{ tipo: string; tipoPersonalizado?: string; nombre: string; temporalidad?: string; descripcion?: string }>;
  };
}

const INFORMANTE_VACIO: Informante = { nombre: '', procedencia: '', cargoRol: '' };
const RITUAL_VACIO: Ritual = { tipo: '', tipoPersonalizado: '', nombre: '', temporalidad: '', descripcion: '' };

function formatError(err: any): string {
  const status = err?.response?.status;
  const data = err?.response?.data;
  // El backend usa 'mensaje' (español) o 'message' (inglés / class-validator)
  const raw = data?.mensaje ?? data?.message;
  if (status === 422) {
    const base = raw ? String(raw) : 'El expediente no puede editarse en su estado actual.';
    return `${base} Si ya está en estado Completo, usa "Regresar a Borrador" desde la pantalla de edición.`;
  }
  if (!raw) return 'Error al guardar la historia oral. Intenta de nuevo.';
  if (Array.isArray(raw)) return raw.join(' · ');
  return String(raw);
}

function buildRitualPayload(r: Ritual) {
  return {
    tipo: r.tipo || 'otro',
    ...(r.tipoPersonalizado && { tipoPersonalizado: r.tipoPersonalizado }),
    nombre: r.nombre,
    ...(r.temporalidad && { temporalidad: r.temporalidad }),
    ...(r.descripcion && { descripcion: r.descripcion }),
  };
}

export default function SeccionHistoriaOral({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [historiaRelatos, setHistoriaRelatos] = useState(initialData?.historiaRelatos ?? '');
  const [informantes, setInformantes] = useState<Informante[]>(
    initialData?.informantes?.length
      ? initialData.informantes.map((i) => ({ nombre: i.nombre, procedencia: i.procedencia ?? '', cargoRol: i.cargoRol ?? '' }))
      : [{ ...INFORMANTE_VACIO }],
  );
  const [rituales, setRituales] = useState<Ritual[]>(
    initialData?.rituales?.length
      ? initialData.rituales.map((r) => ({
          tipo: (TIPOS_RITUAL as readonly string[]).includes(r.tipo) ? r.tipo as typeof TIPOS_RITUAL[number] : 'otro',
          tipoPersonalizado: r.tipoPersonalizado ?? '',
          nombre: r.nombre,
          temporalidad: r.temporalidad ?? '',
          descripcion: r.descripcion ?? '',
        }))
      : [],
  );
  const [cola, setCola] = useState<ArchivoEnCola[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addInformante = () => setInformantes((arr) => [...arr, { ...INFORMANTE_VACIO }]);
  const editInformante = (i: number, k: keyof Informante, v: string) =>
    setInformantes((arr) => arr.map((x, idx) => (idx === i ? { ...x, [k]: v } : x)));
  const removeInformante = (i: number) =>
    setInformantes((arr) => arr.filter((_, idx) => idx !== i));

  const addRitual = () => setRituales((arr) => [...arr, { ...RITUAL_VACIO }]);
  const editRitual = (i: number, k: keyof Ritual, v: string) =>
    setRituales((arr) => arr.map((x, idx) => (idx === i ? { ...x, [k]: v } : x)));
  const removeRitual = (i: number) =>
    setRituales((arr) => arr.filter((_, idx) => idx !== i));

  const subirArchivo = async (item: ArchivoEnCola) => {
    try {
      const res = await expedientesApi.cargarArchivoConProgreso(
        expedienteId,
        new File([item.file], item.nombre, { type: item.file.type }),
        'historiaOral',
        (pct) => setCola((prev) => prev.map((a) => a.localId === item.localId ? { ...a, progreso: pct } : a)),
      );
      setCola((prev) => prev.map((a) =>
        a.localId === item.localId ? { ...a, estado: 'subido', progreso: 100, backendId: res.ids[0] } : a
      ));
    } catch (err: any) {
      const msg = err?.response?.data?.mensaje ?? err?.response?.data?.message ?? 'Error al subir';
      setCola((prev) => prev.map((a) =>
        a.localId === item.localId ? { ...a, estado: 'error', errorMsg: String(msg) } : a
      ));
    }
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    for (const f of Array.from(e.target.files)) {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      const mime = f.type || MIME_POR_EXT[ext] || '';
      const esVideo = mime.startsWith('video/') || mime === 'application/mp4';
      const esAudio = mime.startsWith('audio/');
      if (esVideo && f.size > MAX_VIDEO_MB * 1024 * 1024) {
        setCola((prev) => [...prev, {
          localId: `${Date.now()}-${Math.random()}`,
          file: f, nombre: f.name,
          estado: 'error', progreso: 0,
          errorMsg: `"${f.name}" supera ${MAX_VIDEO_MB} MB máx. para video`,
        }]);
        continue;
      }
      if (esAudio && f.size > MAX_AUDIO_MB * 1024 * 1024) {
        setCola((prev) => [...prev, {
          localId: `${Date.now()}-${Math.random()}`,
          file: f, nombre: f.name,
          estado: 'error', progreso: 0,
          errorMsg: `"${f.name}" supera ${MAX_AUDIO_MB} MB máx. para audio`,
        }]);
        continue;
      }
      const fileConMime = mime && mime !== f.type ? new File([f], f.name, { type: mime }) : f;
      const nuevoItem: ArchivoEnCola = {
        localId: `${Date.now()}-${Math.random()}`,
        file: fileConMime, nombre: f.name,
        estado: 'subiendo', progreso: 0,
      };
      setCola((prev) => [...prev, nuevoItem]);
      subirArchivo(nuevoItem);
    }
    e.target.value = '';
  };

  const quitarArchivo = async (localId: string) => {
    const item = cola.find((a) => a.localId === localId);
    if (!item) return;
    if (item.backendId) {
      await expedientesApi.eliminarMultimedia(expedienteId, item.backendId).catch(() => null);
    }
    setCola((prev) => prev.filter((a) => a.localId !== localId));
  };

  const reintentarArchivo = (localId: string) => {
    const item = cola.find((a) => a.localId === localId);
    if (!item) return;
    setCola((prev) => prev.map((a) =>
      a.localId === localId ? { ...a, estado: 'subiendo', progreso: 0, errorMsg: undefined } : a
    ));
    subirArchivo({ ...item, estado: 'subiendo', progreso: 0 });
  };

  const buildPayload = () => ({
    ...(historiaRelatos && { historiaRelatos }),
    informantes: informantes
      .filter((inf) => inf.nombre.trim())
      .map((inf) => ({
        nombre: inf.nombre,
        ...(inf.procedencia && { procedencia: inf.procedencia }),
        ...(inf.cargoRol && { cargoRol: inf.cargoRol }),
      })),
    rituales: rituales
      .filter((r) => r.nombre.trim())
      .map(buildRitualPayload),
  });

  const haySubiendo = cola.some((a) => a.estado === 'subiendo');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (haySubiendo) return;
    setGuardando(true);
    setError('');
    try {
      await expedientesApi.editarHistoriaOral(expedienteId, buildPayload());
    } catch (err: any) {
      setGuardando(false);
      setError(formatError(err));
      return;
    }
    setGuardando(false);
    onSiguiente();
  };

  const handleAnteriorConGuardado = async () => {
    await expedientesApi.editarHistoriaOral(expedienteId, buildPayload()).catch(() => null);
    onAnterior();
  };

  const charsLeft = MAX_CHARS - historiaRelatos.length;

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>3. Uso Social — Historia, Relatos y Rituales</h2>

      {error && (
        <div className="alert alert-error">
          <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
          {error}
        </div>
      )}
      {/* Historia oral */}
      <div className="field">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label>Narración / Historia Oral del Lugar</label>
          <span style={{ fontSize: 11, color: charsLeft < 500 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
            {historiaRelatos.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} caracteres
          </span>
        </div>
        <textarea
          className="textarea"
          style={{ minHeight: 160 }}
          placeholder="Describe la historia oral del lugar sagrado..."
          value={historiaRelatos}
          maxLength={MAX_CHARS}
          onChange={(e) => setHistoriaRelatos(e.target.value)}
        />
      </div>

      {/* Informantes */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600 }}>Informantes <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--color-text-muted)' }}>(nombre obligatorio)</span></h3>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={addInformante}>
            <span className="material-icons" style={{ fontSize: 14 }}>add</span> Agregar
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {informantes.map((inf, i) => (
            <div key={i} className="informante-row">
              <input className="input" placeholder="Nombre del informante*" value={inf.nombre}
                onChange={(e) => editInformante(i, 'nombre', e.target.value)} />
              <input className="input" placeholder="Procedencia" value={inf.procedencia}
                onChange={(e) => editInformante(i, 'procedencia', e.target.value)} />
              <input className="input" placeholder="Cargo / Rol" value={inf.cargoRol}
                onChange={(e) => editInformante(i, 'cargoRol', e.target.value)} />
              {informantes.length > 1 && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeInformante(i)}>
                  <span className="material-icons" style={{ fontSize: 16 }}>delete</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Rituales */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600 }}>Rituales y Actos Ceremoniales</h3>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={addRitual}>
            <span className="material-icons" style={{ fontSize: 14 }}>add</span> Agregar
          </button>
        </div>

        {rituales.length === 0 && (
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>No se han agregado rituales.</span>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rituales.map((r, i) => (
            <div key={i} style={{ background: '#F9FAFB', border: '1px solid var(--color-border)', borderRadius: 8, padding: '12px 14px', position: 'relative' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => removeRitual(i)}
                style={{ position: 'absolute', top: 8, right: 8, padding: '2px 6px' }}
              >
                <span className="material-icons" style={{ fontSize: 14, color: 'var(--color-danger)' }}>close</span>
              </button>

              <div className="ritual-row">
                <div className="field" style={{ margin: 0 }}>
                  <label>Tipo de ritual</label>
                  <select className="select" value={r.tipo} onChange={(e) => editRitual(i, 'tipo', e.target.value)}>
                    <option value="">Seleccionar tipo</option>
                    {TIPOS_RITUAL.map((t) => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                  {r.tipo === 'otro' && (
                    <input className="input" style={{ marginTop: 6 }} placeholder="Especificar tipo"
                      value={r.tipoPersonalizado} onChange={(e) => editRitual(i, 'tipoPersonalizado', e.target.value)} />
                  )}
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Nombre del ritual</label>
                  <input className="input" placeholder="Nombre" value={r.nombre}
                    onChange={(e) => editRitual(i, 'nombre', e.target.value)} />
                </div>
                <div className="field" style={{ margin: 0 }}>
                  <label>Temporalidad</label>
                  <input className="input" placeholder="Ej. Enero, Ciclo agrícola" value={r.temporalidad}
                    onChange={(e) => editRitual(i, 'temporalidad', e.target.value)} />
                </div>
                <div className="field" style={{ margin: 0, gridColumn: '1 / -1' }}>
                  <label>Descripción</label>
                  <input className="input" placeholder="Quién lo realiza, cómo, significado..." value={r.descripcion}
                    onChange={(e) => editRitual(i, 'descripcion', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Archivos audio/video */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Archivos de Audio y Video</h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 10 }}>
          Los archivos se suben en cuanto los seleccionas. Audio: MP3, WAV, M4A — Video: MP4, MOV, MKV — Máx. 500 MB audio / 100 MB video.
        </p>
        <GestorArchivosExistentes expedienteId={expedienteId} seccion="historiaOral" label="Grabaciones ya subidas" />
        <div style={{ marginTop: 10 }}>
          <input
            ref={inputRef}
            type="file"
            accept="audio/mpeg,audio/wav,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/webm,audio/flac,video/mp4,video/webm,video/ogg,video/quicktime,video/x-msvideo,video/x-matroska,video/x-ms-wmv,video/mpeg"
            multiple
            hidden
            onChange={handleFiles}
          />
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => inputRef.current?.click()}>
            <span className="material-icons" style={{ fontSize: 14 }}>attach_file</span>
            Seleccionar archivos
          </button>
        </div>

        {cola.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {cola.map((a) => (
              <div key={a.localId} style={{ background: '#F9FAFB', borderRadius: 6, padding: '8px 10px', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="material-icons" style={{ fontSize: 16, color: '#6B7280', flexShrink: 0 }}>
                    {a.file.type.startsWith('video') ? 'videocam' : 'mic'}
                  </span>
                  <span style={{ fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {a.nombre}
                    <span style={{ color: 'var(--color-text-muted)', marginLeft: 6 }}>
                      ({(a.file.size / 1024 / 1024).toFixed(1)} MB)
                    </span>
                  </span>
                  {a.estado === 'subiendo' && (
                    <span style={{ fontSize: 11, color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>{a.progreso}%</span>
                  )}
                  {a.estado === 'subido' && (
                    <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-success)', flexShrink: 0 }}>check_circle</span>
                  )}
                  {a.estado === 'error' && (
                    <button type="button" className="btn btn-ghost" style={{ padding: '2px 6px', fontSize: 11, color: 'var(--color-primary)', flexShrink: 0 }} onClick={() => reintentarArchivo(a.localId)}>
                      Reintentar
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost" style={{ padding: '2px 4px', flexShrink: 0 }} onClick={() => quitarArchivo(a.localId)}>
                    <span className="material-icons" style={{ fontSize: 14, color: 'var(--color-danger)' }}>close</span>
                  </button>
                </div>
                {a.estado === 'subiendo' && (
                  <div style={{ height: 3, background: '#E5E7EB', borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', background: 'var(--color-primary)', width: `${a.progreso}%`, transition: 'width 0.25s ease' }} />
                  </div>
                )}
                {a.estado === 'error' && (
                  <p style={{ fontSize: 11, color: 'var(--color-danger)', margin: '4px 0 0 24px' }}>{a.errorMsg}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {haySubiendo && (
        <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '8px 12px', fontSize: 13, color: '#1E40AF', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="spinner" style={{ width: 14, height: 14, borderColor: '#1E40AF', borderTopColor: 'transparent' }} />
          Subiendo archivos... espera antes de avanzar.
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando || haySubiendo}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Elementos
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
