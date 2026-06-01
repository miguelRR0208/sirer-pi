import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { danosHumanos?: string; danosNaturales?: string; riesgosHumanos?: string; riesgosNaturales?: string };
}

function combinarTexto(a?: string, b?: string): string {
  return [a, b].filter(Boolean).join('\n').trim();
}

export default function SeccionConservacion({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [form, setForm] = useState({
    danos: combinarTexto(initialData?.danosHumanos, initialData?.danosNaturales),
    riesgos: combinarTexto(initialData?.riesgosHumanos, initialData?.riesgosNaturales),
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const buildPayload = () => ({
    danosHumanos: form.danos || null,
    danosNaturales: null,
    riesgosHumanos: form.riesgos || null,
    riesgosNaturales: null,
  });

  const handleAnteriorConGuardado = async () => {
    await expedientesApi.editarConservacion(expedienteId, buildPayload()).catch(() => null);
    onAnterior();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      await expedientesApi.editarConservacion(expedienteId, buildPayload());
      onSiguiente();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Error al guardar conservación');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>6. Estado de Conservación</h2>
      {error && <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{error}</p>}

      <div className="card">
        <div className="field">
          <label>¿Presenta algún daño? (humano o natural, mencionarlos)</label>
          <textarea
            className="textarea"
            placeholder="Descripción de daños..."
            value={form.danos}
            onChange={(e) => set('danos', e.target.value)}
            style={{ minHeight: 90 }}
          />
        </div>
      </div>

      <div className="card">
        <div className="field">
          <label>¿Corre algún riesgo? (humano o natural, mencionarlos)</label>
          <textarea
            className="textarea"
            placeholder="Descripción de riesgos..."
            value={form.riesgos}
            onChange={(e) => set('riesgos', e.target.value)}
            style={{ minHeight: 90 }}
          />
        </div>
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
