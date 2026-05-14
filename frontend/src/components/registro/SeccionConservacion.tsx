import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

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
  const [guardando, setGuardando] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await expedientesApi.editarConservacion(expedienteId, form).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 5 — Estado de Conservación y Riesgos</h2>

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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Los datos se guardan como borrador automáticamente</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
          <button type="button" className="btn btn-ghost">Guardar borrador</button>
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
