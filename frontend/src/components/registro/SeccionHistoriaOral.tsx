import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { historiaRelatos?: string };
}

export default function SeccionHistoriaOral({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [historiaRelatos, setHistoriaRelatos] = useState(initialData?.historiaRelatos ?? '');
  const [nombreInformante, setNombreInformante] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const informantes = nombreInformante.trim() ? [{ nombre: nombreInformante.trim() }] : [];
    await expedientesApi.editarHistoriaOral(expedienteId, { historiaRelatos, informantes }).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 3 — Historia Oral y Rituales</h2>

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

      <div className="field">
        <label>Nombre del Informante</label>
        <input className="input" placeholder="Nombre del informante" value={nombreInformante} onChange={(e) => setNombreInformante(e.target.value)} />
      </div>

      <div className="field">
        <label>Descripción de Rituales Asociados</label>
        <textarea className="textarea" placeholder="Describe los rituales asociados al lugar..." />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
        <button type="button" className="btn btn-secondary">Guardar borrador</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Elementos
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
