import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface InitialDatosTecnicos {
  fechaLevantamiento?: string | Date;
  horaInicio?: string;
  horaFin?: string;
  numeroFotografias?: number | null;
  fotoArchivoDesde?: string | null;
  fotoArchivoHasta?: string | null;
  numeroGrabaciones?: number | null;
  grabacionArchivoDesde?: string | null;
  grabacionArchivoHasta?: string | null;
  duracionTotalGrabaciones?: string | null;
  numeroGeorreferencias?: number | null;
  geoArchivoDesde?: string | null;
  geoArchivoHasta?: string | null;
  integrantesEquipo?: string[];
  comentariosFinales?: string | null;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { datosTecnicos?: InitialDatosTecnicos };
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
    fotoArchivoDesde: dt?.fotoArchivoDesde ?? '',
    fotoArchivoHasta: dt?.fotoArchivoHasta ?? '',
    numeroGrabaciones: dt?.numeroGrabaciones != null ? String(dt.numeroGrabaciones) : '',
    grabacionArchivoDesde: dt?.grabacionArchivoDesde ?? '',
    grabacionArchivoHasta: dt?.grabacionArchivoHasta ?? '',
    duracion: dt?.duracionTotalGrabaciones ?? '',
    numeroGeorreferencias: dt?.numeroGeorreferencias != null ? String(dt.numeroGeorreferencias) : '',
    geoArchivoDesde: dt?.geoArchivoDesde ?? '',
    geoArchivoHasta: dt?.geoArchivoHasta ?? '',
    integrantes: dt?.integrantesEquipo?.join(', ') ?? '',
    comentariosFinales: dt?.comentariosFinales ?? '',
  });
  const [guardando, setGuardando] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const buildPayload = () => ({
    ...(form.fechaLevantamiento && { fechaLevantamiento: form.fechaLevantamiento }),
    ...(form.horaInicio && { horaInicio: form.horaInicio }),
    ...(form.horaFin && { horaFin: form.horaFin }),
    ...(form.numeroFotografias && { numeroFotografias: Number(form.numeroFotografias) }),
    ...(form.fotoArchivoDesde && { fotoArchivoDesde: form.fotoArchivoDesde }),
    ...(form.fotoArchivoHasta && { fotoArchivoHasta: form.fotoArchivoHasta }),
    ...(form.numeroGrabaciones && { numeroGrabaciones: Number(form.numeroGrabaciones) }),
    ...(form.grabacionArchivoDesde && { grabacionArchivoDesde: form.grabacionArchivoDesde }),
    ...(form.grabacionArchivoHasta && { grabacionArchivoHasta: form.grabacionArchivoHasta }),
    ...(form.duracion && { duracionTotalGrabaciones: form.duracion }),
    ...(form.numeroGeorreferencias && { numeroGeorreferencias: Number(form.numeroGeorreferencias) }),
    ...(form.geoArchivoDesde && { geoArchivoDesde: form.geoArchivoDesde }),
    ...(form.geoArchivoHasta && { geoArchivoHasta: form.geoArchivoHasta }),
    integrantesEquipo: form.integrantes
      ? form.integrantes.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    ...(form.comentariosFinales && { comentariosFinales: form.comentariosFinales }),
  });

  const handleAnteriorConGuardado = async () => {
    await expedientesApi.editarDatosTecnicos(expedienteId, buildPayload()).catch(() => null);
    onAnterior();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);

    await expedientesApi.editarDatosTecnicos(expedienteId, buildPayload()).catch(() => null);

    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>7. Información Técnica del Levantamiento</h2>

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
            <label>Fotografías realizadas</label>
            <input className="input" type="number" value={form.numeroFotografias} onChange={(e) => set('numeroFotografias', e.target.value)} />
          </div>
          <div className="field">
            <label>Del archivo</label>
            <input className="input" placeholder="No. inicial" value={form.fotoArchivoDesde} onChange={(e) => set('fotoArchivoDesde', e.target.value)} />
          </div>
          <div className="field">
            <label>Al archivo</label>
            <input className="input" placeholder="No. final" value={form.fotoArchivoHasta} onChange={(e) => set('fotoArchivoHasta', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginTop: 12 }}>
          <div className="field">
            <label>Grabaciones realizadas</label>
            <input className="input" type="number" value={form.numeroGrabaciones} onChange={(e) => set('numeroGrabaciones', e.target.value)} />
          </div>
          <div className="field">
            <label>Del archivo</label>
            <input className="input" placeholder="No. inicial" value={form.grabacionArchivoDesde} onChange={(e) => set('grabacionArchivoDesde', e.target.value)} />
          </div>
          <div className="field">
            <label>Al archivo</label>
            <input className="input" placeholder="No. final" value={form.grabacionArchivoHasta} onChange={(e) => set('grabacionArchivoHasta', e.target.value)} />
          </div>
          <div className="field">
            <label>Duración total (hrs)</label>
            <input className="input" value={form.duracion} onChange={(e) => set('duracion', e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 12 }}>
          <div className="field">
            <label>Georreferencias realizadas</label>
            <input className="input" type="number" value={form.numeroGeorreferencias} onChange={(e) => set('numeroGeorreferencias', e.target.value)} />
          </div>
          <div className="field">
            <label>Del archivo</label>
            <input className="input" placeholder="No. inicial" value={form.geoArchivoDesde} onChange={(e) => set('geoArchivoDesde', e.target.value)} />
          </div>
          <div className="field">
            <label>Al archivo</label>
            <input className="input" placeholder="No. final" value={form.geoArchivoHasta} onChange={(e) => set('geoArchivoHasta', e.target.value)} />
          </div>
        </div>

        <div className="field" style={{ marginTop: 12 }}>
          <label>Integrantes del equipo de levantamiento</label>
          <textarea className="textarea" style={{ minHeight: 60 }} placeholder="Separados por coma" value={form.integrantes} onChange={(e) => set('integrantes', e.target.value)} />
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label>Comentario u observaciones finales</label>
          <textarea className="textarea" style={{ minHeight: 70 }} value={form.comentariosFinales} onChange={(e) => set('comentariosFinales', e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Aval Comunitario
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
