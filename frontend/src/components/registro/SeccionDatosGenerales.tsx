import { useState, FormEvent } from 'react';

interface InitialDatosGenerales {
  puebloOriginario?: string;
  nucleoAgrario?: string;
  comunidad?: string;
  numeroLevantamiento?: string;
  tipoEspacio?: string;
  fechaLevantamiento?: string;
  nombreLugar?: string;
  alias?: string;
  comoSeLlega?: string;
}

interface Props {
  onGuardar: (datos: object) => Promise<void>;
  onGuardarBorrador?: (datos: object) => void;
  initialData?: InitialDatosGenerales;
}

const TIPOS_ESPACIO = [
  'Sitio sagrado', 'Lugar sagrado', 'Centro Ceremonial', 'Tukipa',
  'Ruta Sagrada', 'Patio familiar', 'Casa de reunión', 'Capilla', 'Teyupani', 'Otro',
];

const PUEBLOS_ORIGINARIOS = ["Wixárika", "O'dam", "A'udam", "Náayeri", "Mexikan"];

function toDateStr(val?: string | null): string {
  if (!val) return '';
  return String(val).split('T')[0];
}

export default function SeccionDatosGenerales({ onGuardar, onGuardarBorrador, initialData }: Props) {
  const [form, setForm] = useState({
    puebloOriginario: initialData?.puebloOriginario ?? '',
    nucleoAgrario: initialData?.nucleoAgrario ?? '',
    comunidad: initialData?.comunidad ?? '',
    numeroLevantamiento: initialData?.numeroLevantamiento ?? '',
    tipoEspacio: initialData?.tipoEspacio ?? '',
    tipoEspacioPersonalizado: '',
    fechaLevantamiento: toDateStr(initialData?.fechaLevantamiento),
    nombreLugar: initialData?.nombreLugar ?? '',
    alias: initialData?.alias ?? '',
    comoSeLlega: initialData?.comoSeLlega ?? '',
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
          <select className="select" value={form.puebloOriginario} onChange={(e) => set('puebloOriginario', e.target.value)} required>
            <option value="">Seleccionar Pueblo Originario</option>
            {PUEBLOS_ORIGINARIOS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Nuevo Agente / Ejido / Localidad</label>
          <input className="input" placeholder="Nuevo Agente / Ejido / Localidad" value={form.nucleoAgrario} onChange={(e) => set('nucleoAgrario', e.target.value)} />
        </div>
        <div className="field">
          <label>Comunidad<span className="required">*</span></label>
          <input className="input" placeholder="Comunidad" value={form.comunidad} onChange={(e) => set('comunidad', e.target.value)} required />
        </div>
        <div className="field">
          <label>No. de Levantamiento</label>
          <input className="input" placeholder="No. de Levantamiento" value={form.numeroLevantamiento} onChange={(e) => set('numeroLevantamiento', e.target.value)} />
        </div>
        <div className="field">
          <label>Fecha del Levantamiento<span className="required">*</span></label>
          <input className="input" type="date" value={form.fechaLevantamiento} onChange={(e) => set('fechaLevantamiento', e.target.value)} required />
        </div>
        <div className="field">
          <label>Tipo de Espacio Sagrado</label>
          <select className="select" value={form.tipoEspacio} onChange={(e) => set('tipoEspacio', e.target.value)}>
            <option value="">Seleccionar Tipo</option>
            {TIPOS_ESPACIO.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        {form.tipoEspacio === 'Otro' && (
          <div className="field">
            <label>Especificar tipo de espacio<span className="required">*</span></label>
            <input className="input" placeholder="Describir tipo de espacio sagrado" value={form.tipoEspacioPersonalizado} onChange={(e) => set('tipoEspacioPersonalizado', e.target.value)} required />
          </div>
        )}
        <div className="field">
          <label>Nombre del Lugar<span className="required">*</span></label>
          <input className="input" placeholder="Nombre del Lugar" value={form.nombreLugar} onChange={(e) => set('nombreLugar', e.target.value)} required />
        </div>
        <div className="field">
          <label>Alias / Otros Nombres</label>
          <input className="input" placeholder="Alias / Otros Nombres del Lugar" value={form.alias} onChange={(e) => set('alias', e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>¿Cómo se llega al lugar?</label>
        <textarea className="textarea" placeholder="¿Cómo se llega al lugar?" value={form.comoSeLlega} onChange={(e) => set('comoSeLlega', e.target.value)} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 8 }}>
        <button type="button" className="btn btn-secondary" onClick={onGuardarBorrador ? () => onGuardarBorrador(form) : undefined}>Guardar</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : null}
          Siguiente Sección
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
