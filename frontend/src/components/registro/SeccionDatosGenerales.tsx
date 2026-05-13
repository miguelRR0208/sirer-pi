import { useState, FormEvent } from 'react';

interface Props {
  onGuardar: (datos: object) => Promise<void>;
}

const TIPOS = ['Sitio_Sagrado', 'Ruta_Sagrada', 'Lugar_Sagrado', 'Zona_Ceremonial'];

export default function SeccionDatosGenerales({ onGuardar }: Props) {
  const [form, setForm] = useState({
    nombreLugar: '',
    nombreOriginario: '',
    comunidad: '',
    municipio: '',
    tipoEspacioSagrado: '',
    nombreLugarLocal: '',
    fechaLevantamiento: '',
    descripcion: '',
  });
  const [guardando, setGuardando] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await onGuardar(form).finally(() => setGuardando(false));
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 1 — Datos Generales</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="field">
          <label>Pueblo Originario<span className="required">*</span></label>
          <input className="input" placeholder="Pueblo Originario" value={form.nombreOriginario} onChange={(e) => set('nombreOriginario', e.target.value)} />
        </div>
        <div className="field">
          <label>Nuevo Agente / Ejido / Localidad</label>
          <input className="input" placeholder="Nuevo Agente / Ejido / Localidad" value={form.nombreLugarLocal} onChange={(e) => set('nombreLugarLocal', e.target.value)} />
        </div>
        <div className="field">
          <label>Comunidad<span className="required">*</span></label>
          <input className="input" placeholder="Comunidad" value={form.comunidad} onChange={(e) => set('comunidad', e.target.value)} required />
        </div>
        <div className="field">
          <label>No. de Levantamiento</label>
          <input className="input" placeholder="No. de Levantamiento" value={form.municipio} onChange={(e) => set('municipio', e.target.value)} />
        </div>
        <div className="field">
          <label>Fecha del Levantamiento<span className="required">*</span></label>
          <input className="input" type="date" value={form.fechaLevantamiento} onChange={(e) => set('fechaLevantamiento', e.target.value)} required />
        </div>
        <div className="field">
          <label>Tipo de Espacio Sagrado<span className="required">*</span></label>
          <select className="select" value={form.tipoEspacioSagrado} onChange={(e) => set('tipoEspacioSagrado', e.target.value)} required>
            <option value="">Seleccionar Tipo</option>
            {TIPOS.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Nombre del Lugar<span className="required">*</span></label>
          <input className="input" placeholder="Nombre del Lugar" value={form.nombreLugar} onChange={(e) => set('nombreLugar', e.target.value)} required />
        </div>
      </div>

      <div className="field">
        <label>Alias / Otros Nombres del Lugar</label>
        <input className="input" placeholder="Alias / Otros Nombres del Lugar" value={''} readOnly />
      </div>

      <div className="field">
        <label>¿Cómo se llega al lugar?</label>
        <textarea className="textarea" placeholder="¿Cómo se llega al lugar?" value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 8 }}>
        <button type="button" className="btn btn-secondary">Guardar Borrador</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : null}
          Siguiente Sección
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
