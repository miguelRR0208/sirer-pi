import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

const TIPOS_RITUAL = ['peregrinacion', 'fiesta', 'ceremonia', 'rito', 'ofrenda', 'recoleccion', 'caceria', 'campamentos', 'otro'] as const;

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
  const [archivos, setArchivos] = useState<File[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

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

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setArchivos((prev) => [...prev, ...files]);
  };

  const removeArchivo = (i: number) =>
    setArchivos((arr) => arr.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    const payload: Record<string, unknown> = {
      historiaRelatos: historiaRelatos || undefined,
      informantes: informantes.filter((inf) => inf.nombre.trim()).map((inf) => ({
        nombre: inf.nombre,
        ...(inf.procedencia && { procedencia: inf.procedencia }),
        ...(inf.cargoRol && { cargoRol: inf.cargoRol }),
      })),
      rituales: rituales.filter((r) => r.nombre.trim()).map((r) => ({
        tipo: r.tipo || 'otro',
        ...(r.tipoPersonalizado && { tipoPersonalizado: r.tipoPersonalizado }),
        nombre: r.nombre,
        ...(r.temporalidad && { temporalidad: r.temporalidad }),
        ...(r.descripcion && { descripcion: r.descripcion }),
      })),
    };
    try {
      await expedientesApi.editarHistoriaOral(expedienteId, payload);
      if (archivos.length > 0) {
        await expedientesApi.cargarMultimedia(expedienteId, archivos, 'historiaOral');
      }
      onSiguiente();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Error al guardar historia oral');
    } finally {
      setGuardando(false);
    }
  };

  const handleAnteriorConGuardado = async () => {
    const payload: Record<string, unknown> = {
      historiaRelatos: historiaRelatos || undefined,
      informantes: informantes.filter((inf) => inf.nombre.trim()).map((inf) => ({
        nombre: inf.nombre,
        ...(inf.procedencia && { procedencia: inf.procedencia }),
        ...(inf.cargoRol && { cargoRol: inf.cargoRol }),
      })),
      rituales: rituales.filter((r) => r.nombre.trim()).map((r) => ({
        tipo: r.tipo || 'otro',
        nombre: r.nombre,
        ...(r.temporalidad && { temporalidad: r.temporalidad }),
        ...(r.descripcion && { descripcion: r.descripcion }),
      })),
    };
    await expedientesApi.editarHistoriaOral(expedienteId, payload).catch(() => null);
    onAnterior();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>3. Uso Social — Historia, Relatos y Rituales</h2>
      {error && <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{error}</p>}

      <div className="field">
        <label>Narración / Historia Oral del Lugar</label>
        <textarea
          className="textarea"
          style={{ minHeight: 160 }}
          placeholder="Describe la historia oral del lugar sagrado..."
          value={historiaRelatos}
          onChange={(e) => setHistoriaRelatos(e.target.value)}
        />
      </div>

      {/* Informantes */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600 }}>Informantes</h3>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={addInformante}>
            <span className="material-icons" style={{ fontSize: 14 }}>add</span> Agregar
          </button>
        </div>
        {informantes.map((inf, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            <input className="input" placeholder="Nombre del informante" value={inf.nombre} onChange={(e) => editInformante(i, 'nombre', e.target.value)} />
            <input className="input" placeholder="Procedencia" value={inf.procedencia} onChange={(e) => editInformante(i, 'procedencia', e.target.value)} />
            <input className="input" placeholder="Cargo / Rol" value={inf.cargoRol} onChange={(e) => editInformante(i, 'cargoRol', e.target.value)} />
            {informantes.length > 1 && (
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => removeInformante(i)}>
                <span className="material-icons" style={{ fontSize: 16 }}>delete</span>
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Rituales */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 13, fontWeight: 600 }}>Rituales Asociados</h3>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 12 }} onClick={addRitual}>
            <span className="material-icons" style={{ fontSize: 14 }}>add</span> Agregar
          </button>
        </div>
        {rituales.map((r, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 8, marginBottom: 8, alignItems: 'start' }}>
            <div className="field" style={{ margin: 0 }}>
              <select className="select" value={r.tipo} onChange={(e) => editRitual(i, 'tipo', e.target.value)}>
                <option value="">Tipo de ritual</option>
                {TIPOS_RITUAL.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
              {r.tipo === 'otro' && (
                <input className="input" style={{ marginTop: 4 }} placeholder="Especificar tipo" value={r.tipoPersonalizado} onChange={(e) => editRitual(i, 'tipoPersonalizado', e.target.value)} />
              )}
            </div>
            <input className="input" placeholder="Nombre del ritual" value={r.nombre} onChange={(e) => editRitual(i, 'nombre', e.target.value)} />
            <input className="input" placeholder="Temporalidad (ej. Enero)" value={r.temporalidad} onChange={(e) => editRitual(i, 'temporalidad', e.target.value)} />
            <input className="input" placeholder="Descripción breve" value={r.descripcion} onChange={(e) => editRitual(i, 'descripcion', e.target.value)} />
            <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => removeRitual(i)}>
              <span className="material-icons" style={{ fontSize: 16 }}>delete</span>
            </button>
          </div>
        ))}
        {rituales.length === 0 && (
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>No se han agregado rituales.</span>
        )}
      </div>

      {/* Archivos audio/video */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Archivos de Audio y Video</h3>
        <GestorArchivosExistentes expedienteId={expedienteId} seccion="historiaOral" label="Grabaciones" />
        <input
          type="file"
          accept="audio/*,video/*"
          multiple
          onChange={handleFiles}
          style={{ fontSize: 13, marginBottom: 8 }}
        />
        {archivos.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
            {archivos.map((a, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F3F4F6', borderRadius: 6, padding: '6px 10px' }}>
                <span className="material-icons" style={{ fontSize: 16, color: '#6B7280' }}>
                  {a.type.startsWith('video') ? 'videocam' : 'mic'}
                </span>
                <span style={{ fontSize: 12, flex: 1 }}>{a.name} ({(a.size / 1024).toFixed(0)} KB)</span>
                <button type="button" className="btn btn-ghost" style={{ padding: '2px 6px' }} onClick={() => removeArchivo(i)}>
                  <span className="material-icons" style={{ fontSize: 14 }}>close</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Elementos
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
