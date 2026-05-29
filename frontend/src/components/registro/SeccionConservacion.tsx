import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { danosHumanos?: string; danosNaturales?: string; riesgosHumanos?: string; riesgosNaturales?: string };
}

export default function SeccionConservacion({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [form, setForm] = useState({
    danosHumanos: initialData?.danosHumanos ?? '',
    danosNaturales: initialData?.danosNaturales ?? '',
    riesgosHumanos: initialData?.riesgosHumanos ?? '',
    riesgosNaturales: initialData?.riesgosNaturales ?? '',
  });
  const [fotos, setFotos] = useState<File[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleFotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setFotos((prev) => [...prev, ...files]);
  };

  const removeFoto = (i: number) => setFotos((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await expedientesApi.editarConservacion(expedienteId, { ...form });
      if (fotos.length > 0) {
        await expedientesApi.cargarMultimedia(expedienteId, fotos, 'conservacion');
      }
      onSiguiente();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Error al guardar conservación');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 5 — Estado de Conservación y Riesgos</h2>
      {error && <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{error}</p>}

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Daños</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="field">
            <label>Daños Humanos</label>
            <textarea className="textarea" placeholder="Construcciones ilegales, turismo masivo, extracción..." value={form.danosHumanos} onChange={(e) => set('danosHumanos', e.target.value)} />
          </div>
          <div className="field">
            <label>Daños Naturales</label>
            <textarea className="textarea" placeholder="Erosión, inundaciones, sismos, derrumbes..." value={form.danosNaturales} onChange={(e) => set('danosNaturales', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Riesgos</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="field">
            <label>Riesgos Humanos</label>
            <textarea className="textarea" placeholder="Talamontes, contaminación, saqueo..." value={form.riesgosHumanos} onChange={(e) => set('riesgosHumanos', e.target.value)} />
          </div>
          <div className="field">
            <label>Riesgos Naturales</label>
            <textarea className="textarea" placeholder="Incendios, sequía, inundaciones..." value={form.riesgosNaturales} onChange={(e) => set('riesgosNaturales', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Evidencias fotográficas */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Evidencias Fotográficas</h3>
        <GestorArchivosExistentes expedienteId={expedienteId} seccion="conservacion" label="Fotos de evidencia" />
        <input type="file" accept="image/*" multiple onChange={handleFotos} style={{ fontSize: 13 }} />
        {fotos.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {fotos.map((f, i) => (
              <div key={i} style={{ position: 'relative' }}>
                <img src={URL.createObjectURL(f)} alt={f.name} style={{ width: 100, height: 80, objectFit: 'cover', borderRadius: 6 }} />
                <button
                  type="button"
                  onClick={() => removeFoto(i)}
                  style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <span className="material-icons" style={{ fontSize: 12, color: '#fff' }}>close</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Los datos se guardan como borrador automáticamente</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
            Siguiente: Técnicos
            <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>
      </div>
    </form>
  );
}
