import { useState, FormEvent, useEffect, useRef } from 'react';
import { expedientesApi } from '../../api/expedientes';
import { usuariosApi } from '../../api/usuarios';

interface Participante {
  cargo: string;
  nombre: string;
}

interface UsuarioAsignado {
  id: string;
  nombreCompleto: string;
  username: string;
  comunidad?: string;
  rol?: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: {
    autoridad?: string;
    participantes?: Participante[];
    usuariosConAcceso?: UsuarioAsignado[];
  };
}

const PARTICIPANTE_VACIO: Participante = { cargo: '', nombre: '' };

export default function SeccionAval({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [autoridad, setAutoridad] = useState(initialData?.autoridad ?? '');
  const [participantes, setParticipantes] = useState<Participante[]>(
    initialData?.participantes?.length ? initialData.participantes : [{ ...PARTICIPANTE_VACIO }],
  );
  const [usuariosConAcceso, setUsuariosConAcceso] = useState<UsuarioAsignado[]>(
    initialData?.usuariosConAcceso ?? [],
  );
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState<UsuarioAsignado[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const busquedaTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (busquedaTimeout.current) clearTimeout(busquedaTimeout.current);
    if (!busqueda.trim()) { setResultados([]); return; }
    busquedaTimeout.current = setTimeout(async () => {
      setBuscando(true);
      try {
        const data = await usuariosApi.buscarParticipantes(busqueda);
        const yaAsignados = new Set(usuariosConAcceso.map((a) => a.id));
        setResultados(data.resultados.filter((u: UsuarioAsignado) => !yaAsignados.has(u.id)));
      } catch {
        setResultados([]);
      } finally {
        setBuscando(false);
      }
    }, 400);
  }, [busqueda, usuariosConAcceso]);

  const agregar = (u: UsuarioAsignado) => {
    setUsuariosConAcceso((prev) => [...prev, u]);
    setBusqueda('');
    setResultados([]);
  };

  const quitar = (id: string) =>
    setUsuariosConAcceso((prev) => prev.filter((a) => a.id !== id));

  const agregarParticipante = () =>
    setParticipantes((p) => [...p, { ...PARTICIPANTE_VACIO }]);

  const editarParticipante = (i: number, k: keyof Participante, v: string) =>
    setParticipantes((ps) => ps.map((p, idx) => (idx === i ? { ...p, [k]: v } : p)));

  const eliminarParticipante = (i: number) =>
    setParticipantes((ps) => ps.filter((_, idx) => idx !== i));

  const guardarDatos = async () => {
    const participantesValidos = participantes.filter((p) => p.nombre || p.cargo);
    const investigadoresIds = usuariosConAcceso.filter((u) => u.rol === 'Investigador').map((u) => u.id);
    const autoridadesIds = usuariosConAcceso.filter((u) => u.rol !== 'Investigador').map((u) => u.id);

    await Promise.all([
      expedientesApi.editarAval(expedienteId, {
        autoridad: autoridad || '',
        participantes: participantesValidos,
      }).catch(() => null),
      expedientesApi.asignarInvestigadores(expedienteId, investigadoresIds).catch(() => null),
      expedientesApi.asignarAutoridades(expedienteId, autoridadesIds).catch(() => null),
    ]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await guardarDatos();
    setGuardando(false);
    onSiguiente();
  };

  const handleAnteriorConGuardado = async () => {
    await guardarDatos();
    onAnterior();
  };

  const rolChip = (rol?: string) => {
    if (rol === 'Investigador') return { bg: '#DBEAFE', color: '#1D4ED8', label: 'Inv' };
    return { bg: '#EDE9FE', color: '#7C3AED', label: 'Aut' };
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>8. Aval Comunitario / Ejidal / Autoridad Local</h2>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
        Aval y participación de la comunidad
      </p>

      {/* Acceso al expediente */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
          Usuarios con acceso al expediente ({usuariosConAcceso.length})
        </h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 10 }}>
          Investigadores y autoridades que podrán ver y editar este expediente.
        </p>

        <div style={{ position: 'relative', marginBottom: 8 }}>
          <input
            className="input"
            placeholder="Buscar investigador o autoridad por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {buscando && (
            <span className="spinner" style={{ position: 'absolute', right: 10, top: 10, width: 14, height: 14 }} />
          )}
        </div>

        {resultados.length > 0 && (
          <div className="card" style={{ padding: 0, marginBottom: 8, border: '1px solid #E5E7EB', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            {resultados.map((u) => {
              const chip = rolChip(u.rol);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => agregar(u)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#F3F4F6')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
                >
                  <span className="material-icons" style={{ fontSize: 16, color: chip.color }}>person</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{u.nombreCompleto}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>@{u.username}{u.comunidad ? ` · ${u.comunidad}` : ''}</div>
                  </div>
                  <span className="badge" style={{ background: chip.bg, color: chip.color, fontSize: 10 }}>{chip.label === 'Inv' ? 'Investigador' : 'Autoridad'}</span>
                  <span className="material-icons" style={{ fontSize: 14, color: 'var(--color-success)' }}>add_circle</span>
                </button>
              );
            })}
          </div>
        )}

        {usuariosConAcceso.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {usuariosConAcceso.map((a) => {
              const chip = rolChip(a.rol);
              return (
                <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: '#F9FAFB', borderRadius: 6, border: '1px solid var(--color-border)' }}>
                  <span className="material-icons" style={{ fontSize: 16, color: chip.color }}>person</span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{a.nombreCompleto}</span>
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginLeft: 6 }}>@{a.username}</span>
                  </div>
                  <span className="badge" style={{ background: chip.bg, color: chip.color, fontSize: 10 }}>
                    {a.rol === 'Investigador' ? 'Investigador' : 'Autoridad'}
                  </span>
                  <button type="button" className="btn btn-ghost" style={{ padding: '2px 6px' }} onClick={() => quitar(a.id)}>
                    <span className="material-icons" style={{ fontSize: 14, color: 'var(--color-danger)' }}>person_remove</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
            Ningún usuario asignado aún.
          </p>
        )}
      </div>

      {/* Autoridad Local */}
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

      {/* Participantes */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Participantes en el proceso de levantamiento</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginBottom: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Cargo</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Nombre</span>
          <span style={{ width: 38 }} />
        </div>
        {participantes.map((p, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            <input className="input" placeholder="Cargo" value={p.cargo} onChange={(e) => editarParticipante(i, 'cargo', e.target.value)} />
            <input className="input" placeholder="Nombre" value={p.nombre} onChange={(e) => editarParticipante(i, 'nombre', e.target.value)} />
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
        <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Ficha PDF
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
