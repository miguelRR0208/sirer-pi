import { useState, useRef, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: {
    danosHumanos?: string | null;
    danosNaturales?: string | null;
    riesgosHumanos?: string | null;
    riesgosNaturales?: string | null;
  };
}

const MAX_IMAGENES = 10;
const MAX_IMG_MB = 10;

export default function SeccionConservacion({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [form, setForm] = useState({
    danosHumanos: initialData?.danosHumanos ?? '',
    danosNaturales: initialData?.danosNaturales ?? '',
    riesgosHumanos: initialData?.riesgosHumanos ?? '',
    riesgosNaturales: initialData?.riesgosNaturales ?? '',
  });
  const [imagenesNuevas, setImagenesNuevas] = useState<{ file: File; nombre: string }[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSeleccionarImgs = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const archivos = Array.from(e.target.files);
    const errores: string[] = [];
    const validas: { file: File; nombre: string }[] = [];

    for (const f of archivos) {
      if (imagenesNuevas.length + validas.length >= MAX_IMAGENES) {
        errores.push(`Máximo ${MAX_IMAGENES} imágenes permitidas.`);
        break;
      }
      if (f.size > MAX_IMG_MB * 1024 * 1024) {
        errores.push(`"${f.name}" supera ${MAX_IMG_MB} MB.`);
        continue;
      }
      validas.push({ file: f, nombre: f.name });
    }

    if (errores.length) setError(errores.join(' '));
    else setError('');
    setImagenesNuevas((prev) => [...prev, ...validas]);
    e.target.value = '';
  };

  const quitarImagen = (i: number) => setImagenesNuevas((prev) => prev.filter((_, idx) => idx !== i));

  const renombrarImagen = (i: number, nombre: string) =>
    setImagenesNuevas((prev) => prev.map((item, idx) => idx === i ? { ...item, nombre } : item));

  const buildPayload = () => {
    const obj: Record<string, string> = {};
    if (form.danosHumanos) obj.danosHumanos = form.danosHumanos;
    if (form.danosNaturales) obj.danosNaturales = form.danosNaturales;
    if (form.riesgosHumanos) obj.riesgosHumanos = form.riesgosHumanos;
    if (form.riesgosNaturales) obj.riesgosNaturales = form.riesgosNaturales;
    return obj;
  };

  const guardarDatos = async () => {
    await expedientesApi.editarConservacion(expedienteId, buildPayload()).catch(() => null);
    if (imagenesNuevas.length > 0) {
      const files = imagenesNuevas.map(({ file, nombre }) => {
        const renamed = new File([file], nombre, { type: file.type });
        return renamed;
      });
      await expedientesApi.cargarMultimedia(expedienteId, files, 'conservacion').catch(() => null);
    }
  };

  const handleAnteriorConGuardado = async () => {
    await guardarDatos();
    onAnterior();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await guardarDatos();
      onSiguiente();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Error al guardar conservación');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>6. Estado de Conservación y Riesgos</h2>
      {error && <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{error}</p>}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 0 }}>Daños</h3>
        <div className="field">
          <label>Descripción de daños humanos</label>
          <textarea
            className="textarea"
            placeholder="Descripción de daños causados por actividad humana..."
            value={form.danosHumanos}
            onChange={(e) => set('danosHumanos', e.target.value)}
            maxLength={5000}
            style={{ minHeight: 80 }}
          />
        </div>
        <div className="field">
          <label>Descripción de daños naturales</label>
          <textarea
            className="textarea"
            placeholder="Descripción de daños causados por fenómenos naturales..."
            value={form.danosNaturales}
            onChange={(e) => set('danosNaturales', e.target.value)}
            maxLength={5000}
            style={{ minHeight: 80 }}
          />
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 0 }}>Riesgos</h3>
        <div className="field">
          <label>Descripción de riesgos humanos</label>
          <textarea
            className="textarea"
            placeholder="Descripción de riesgos por actividad humana..."
            value={form.riesgosHumanos}
            onChange={(e) => set('riesgosHumanos', e.target.value)}
            maxLength={5000}
            style={{ minHeight: 80 }}
          />
        </div>
        <div className="field">
          <label>Descripción de riesgos naturales</label>
          <textarea
            className="textarea"
            placeholder="Descripción de riesgos naturales..."
            value={form.riesgosNaturales}
            onChange={(e) => set('riesgosNaturales', e.target.value)}
            maxLength={5000}
            style={{ minHeight: 80 }}
          />
        </div>
      </div>

      {/* Fotografías de evidencia */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
          Fotografías de evidencia ({imagenesNuevas.length}/{MAX_IMAGENES})
        </h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 12 }}>
          Hasta {MAX_IMAGENES} imágenes JPG o PNG, máx. {MAX_IMG_MB} MB cada una.
        </p>

        <GestorArchivosExistentes expedienteId={expedienteId} seccion="conservacion" label="Fotografías ya subidas" />

        {imagenesNuevas.length < MAX_IMAGENES && (
          <>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png" multiple hidden onChange={handleSeleccionarImgs} />
            <button type="button" className="btn btn-secondary" style={{ marginBottom: 12 }} onClick={() => inputRef.current?.click()}>
              <span className="material-icons" style={{ fontSize: 14 }}>add_photo_alternate</span>
              Agregar imágenes
            </button>
          </>
        )}

        {imagenesNuevas.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {imagenesNuevas.map((img, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: '#F9FAFB', borderRadius: 6 }}>
                <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>image</span>
                <input
                  className="input"
                  style={{ flex: 1, fontSize: 12 }}
                  value={img.nombre}
                  onChange={(e) => renombrarImagen(i, e.target.value)}
                  placeholder="Nombre del archivo"
                />
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  {(img.file.size / 1024 / 1024).toFixed(1)} MB
                </span>
                <button type="button" className="btn btn-ghost" style={{ padding: '2px 6px' }} onClick={() => quitarImagen(i)}>
                  <span className="material-icons" style={{ fontSize: 14, color: 'var(--color-danger)' }}>close</span>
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
          Siguiente: Información Técnica
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
