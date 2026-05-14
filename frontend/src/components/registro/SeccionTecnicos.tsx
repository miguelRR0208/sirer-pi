import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface InitialDatosTecnicos {
  fechaLevantamiento?: string | Date;
  horaInicio?: string;
  horaFin?: string;
  numeroFotografias?: number | null;
  numeroGrabaciones?: number | null;
  duracionTotalGrabaciones?: string | null;
  integrantesEquipo?: string[];
  comentariosFinales?: string | null;
}

interface InitialAval {
  autoridad?: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { datosTecnicos?: InitialDatosTecnicos; aval?: InitialAval };
}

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
    numeroGrabaciones: dt?.numeroGrabaciones != null ? String(dt.numeroGrabaciones) : '',
    duracion: dt?.duracionTotalGrabaciones ?? '',
    integrantes: dt?.integrantesEquipo?.join(', ') ?? '',
    comentariosFinales: dt?.comentariosFinales ?? '',
    nombreAutoridad: initialData?.aval?.autoridad ?? '',
  });
  const [guardando, setGuardando] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);

    await expedientesApi.editarDatosTecnicos(expedienteId, {
      ...(form.fechaLevantamiento && { fechaLevantamiento: form.fechaLevantamiento }),
      ...(form.horaInicio && { horaInicio: form.horaInicio }),
      ...(form.horaFin && { horaFin: form.horaFin }),
      ...(form.numeroFotografias && { numeroFotografias: Number(form.numeroFotografias) }),
      ...(form.numeroGrabaciones && { numeroGrabaciones: Number(form.numeroGrabaciones) }),
      ...(form.duracion && { duracionTotalGrabaciones: form.duracion }),
      integrantesEquipo: form.integrantes
        ? form.integrantes.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      ...(form.comentariosFinales && { comentariosFinales: form.comentariosFinales }),
    }).catch(() => null);

    if (form.nombreAutoridad) {
      await expedientesApi.editarAval(expedienteId, {
        autoridad: form.nombreAutoridad,
        participantes: [],
      }).catch(() => null);
    }

    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 6 — Datos Técnicos y Aval Comunitario</h2>

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Datos del levantamiento</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12 }}>
          <div className="field">
            <label>Fecha</label>
            <input className="input" type="date" value={form.fechaLevantamiento} onChange={(e) => set('fechaLevantamiento', e.target.value)} />
          </div>
          <div className="field">
            <label>Hora inicio</label>
            <input className="input" type="time" style={{ width: 130 }} value={form.horaInicio} onChange={(e) => set('horaInicio', e.target.value)} />
          </div>
          <div className="field">
            <label>Hora fin</label>
            <input className="input" type="time" style={{ width: 130 }} value={form.horaFin} onChange={(e) => set('horaFin', e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 12 }}>
          <div className="field">
            <label>No. fotografías</label>
            <input className="input" type="number" value={form.numeroFotografias} onChange={(e) => set('numeroFotografias', e.target.value)} />
          </div>
          <div className="field">
            <label>No. grabaciones</label>
            <input className="input" type="number" value={form.numeroGrabaciones} onChange={(e) => set('numeroGrabaciones', e.target.value)} />
          </div>
          <div className="field">
            <label>Duración total (hrs)</label>
            <input className="input" value={form.duracion} onChange={(e) => set('duracion', e.target.value)} />
          </div>
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Integrantes del equipo de levantamiento</label>
          <textarea className="textarea" style={{ minHeight: 60 }} placeholder="Separados por coma" value={form.integrantes} onChange={(e) => set('integrantes', e.target.value)} />
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Comentarios finales</label>
          <textarea className="textarea" style={{ minHeight: 70 }} value={form.comentariosFinales} onChange={(e) => set('comentariosFinales', e.target.value)} />
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Aval Comunitario</h3>
        <div className="field">
          <label>Nombre de la autoridad local que avala</label>
          <input className="input" value={form.nombreAutoridad} onChange={(e) => set('nombreAutoridad', e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Los datos se guardan como borrador automáticamente</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
          <button type="button" className="btn btn-ghost">Guardar borrador</button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
            Siguiente: Multimedia
            <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>
      </div>
    </form>
  );
}
