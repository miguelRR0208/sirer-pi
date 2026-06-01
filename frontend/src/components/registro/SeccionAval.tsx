import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface Participante {
  cargo: string;
  nombre: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: { autoridad?: string; participantes?: Participante[] };
}

const PARTICIPANTE_VACIO: Participante = { cargo: '', nombre: '' };

export default function SeccionAval({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [autoridad, setAutoridad] = useState(initialData?.autoridad ?? '');
  const [participantes, setParticipantes] = useState<Participante[]>(
    initialData?.participantes?.length ? initialData.participantes : [{ ...PARTICIPANTE_VACIO }],
  );
  const [guardando, setGuardando] = useState(false);

  const agregarParticipante = () =>
    setParticipantes((p) => [...p, { ...PARTICIPANTE_VACIO }]);

  const editarParticipante = (i: number, k: keyof Participante, v: string) =>
    setParticipantes((ps) => ps.map((p, idx) => (idx === i ? { ...p, [k]: v } : p)));

  const eliminarParticipante = (i: number) =>
    setParticipantes((ps) => ps.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const participantesValidos = participantes.filter((p) => p.nombre || p.cargo);
    await expedientesApi.editarAval(expedienteId, {
      autoridad: autoridad || '',
      participantes: participantesValidos,
    }).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>8. Aval Comunitario / Ejidal / Autoridad Local</h2>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
        Aval y participación de la comunidad
      </p>

      <div className="card">
        <div className="field">
          <label>Autoridad Local</label>
          <input
            className="input"
            placeholder="Nombre de la autoridad local que avala"
            value={autoridad}
            onChange={(e) => setAutoridad(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Participantes en el proceso de levantamiento</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Cargo</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Nombre</span>
          <span style={{ width: 38 }} />
        </div>
        {participantes.map((p, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            <input
              className="input"
              placeholder="Cargo"
              value={p.cargo}
              onChange={(e) => editarParticipante(i, 'cargo', e.target.value)}
            />
            <input
              className="input"
              placeholder="Nombre"
              value={p.nombre}
              onChange={(e) => editarParticipante(i, 'nombre', e.target.value)}
            />
            {participantes.length > 1 && (
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => eliminarParticipante(i)}>
                <span className="material-icons" style={{ fontSize: 16 }}>delete</span>
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-ghost" onClick={agregarParticipante} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
          <span className="material-icons" style={{ fontSize: 14 }}>add</span>
          Agregar participante
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Ficha PDF
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
