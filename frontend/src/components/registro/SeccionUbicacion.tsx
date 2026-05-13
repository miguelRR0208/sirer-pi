import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
}

export default function SeccionUbicacion({ expedienteId, onSiguiente, onAnterior }: Props) {
  const [form, setForm] = useState({
    municipio: '',
    estadoGeografico: '',
    referenciasGeograficas: '',
    latitud: '',
    longitud: '',
    altitud: '',
  });
  const [guardando, setGuardando] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await expedientesApi.editarUbicacion(expedienteId, {
      ...form,
      latitud: form.latitud ? Number(form.latitud) : undefined,
      longitud: form.longitud ? Number(form.longitud) : undefined,
      altitud: form.altitud ? Number(form.altitud) : undefined,
    }).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 2 — Ubicación Geográfica</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="field">
          <label>Municipio<span className="required">*</span></label>
          <input className="input" placeholder="Municipio" value={form.municipio} onChange={(e) => set('municipio', e.target.value)} required />
        </div>
        <div className="field">
          <label>Estado<span className="required">*</span></label>
          <input className="input" placeholder="Estado" value={form.estadoGeografico} onChange={(e) => set('estadoGeografico', e.target.value)} required />
        </div>
        <div className="field">
          <label>Latitud</label>
          <input className="input" type="number" step="any" placeholder="Latitud" value={form.latitud} onChange={(e) => set('latitud', e.target.value)} />
        </div>
        <div className="field">
          <label>Longitud</label>
          <input className="input" type="number" step="any" placeholder="Longitud" value={form.longitud} onChange={(e) => set('longitud', e.target.value)} />
        </div>
        <div className="field">
          <label>Altitud (msnm)</label>
          <input className="input" type="number" step="any" placeholder="Altitud" value={form.altitud} onChange={(e) => set('altitud', e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>Referencias Geográficas</label>
        <textarea className="textarea" placeholder="Referencias geográficas del lugar..." value={form.referenciasGeograficas} onChange={(e) => set('referenciasGeograficas', e.target.value)} />
      </div>

      <div style={{
        height: 200, borderRadius: 8, background: '#D1D5DB',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8,
      }}>
        <span className="material-icons" style={{ fontSize: 40, color: '#6B7280' }}>map</span>
        <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>Mapa interactivo — Captura de punto</span>
        <button type="button" className="btn" style={{ background: '#2563EB', color: '#fff', fontSize: 12 }}>
          Capturar en mapa
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
        <button type="button" className="btn btn-secondary">Guardar borrador</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Historia
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
