import { useState, FormEvent, useEffect, useRef } from 'react';
import { expedientesApi } from '../../api/expedientes';
import { usuariosApi } from '../../api/usuarios';
import { useAuth } from '../../hooks/useAuth';

interface Participante {
  cargo: string;
  nombre: string;
}

interface UsuarioAsignado {
  id: string;
  nombreCompleto: string;
  username: string;
  comunidad?: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: {
    autoridad?: string;
    participantes?: Participante[];
    autoridadesAsignadas?: UsuarioAsignado[];
    investigadoresAsignados?: UsuarioAsignado[];
  };
}

const PARTICIPANTE_VACIO: Participante = { cargo: '', nombre: '' };

export default function SeccionAval({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const { usuario } = useAuth();
  const esAutoridad = usuario?.rol === 'AutoridadIndigena';

  const [autoridad, setAutoridad] = useState(initialData?.autoridad ?? '');
  const [participantes, setParticipantes] = useState<Participante[]>(
    initialData?.participantes?.length ? initialData.participantes : [{ ...PARTICIPANTE_VACIO }],
  );
  const [usuariosAsignados, setUsuariosAsignados] = useState<UsuarioAsignado[]>(
    esAutoridad
      ? (initialData?.investigadoresAsignados ?? [])
      : (initialData?.autoridadesAsignadas ?? []),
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
        const data = esAutoridad
          ? await usuariosApi.buscarInvestigadores(busqueda)
          : await usuariosApi.buscarAutoridadesIndigenas(busqueda);
        const yaAsignados = new Set(usuariosAsignados.map((a) => a.id));
        setResultados(data.resultados.filter((u) => !yaAsignados.has(u.id)));
      } catch {
        setResultados([]);
      } finally {
        setBuscando(false);
      }
    }, 400);
  }, [busqueda, esAutoridad]);

  const agregar = (u: UsuarioAsignado) => {
    setUsuariosAsignados((prev) => [...prev, u]);
    setBusqueda('');
    setResultados([]);
  };

  const quitar = (id: string) =>
    setUsuariosAsignados((prev) => prev.filter((a) => a.id !== id));

  const agregarParticipante = () =>
    setParticipantes((p) => [...p, { ...PARTICIPANTE_VACIO }]);

  const editarParticipante = (i: number, k: keyof Participante, v: string) =>
    setParticipantes((ps) => ps.map((p, idx) => (idx === i ? { ...p, [k]: v } : p)));

  const eliminarParticipante = (i: number) =>
    setParticipantes((ps) => ps.filter((_, idx) => idx !== i));

  const guardarDatos = async () => {
    const participantesValidos = participantes.filter((p) => p.nombre || p.cargo);
    const ids = usuariosAsignados.map((a) => a.id);
    await Promise.all([
      expedientesApi.editarAval(expedienteId, {
        autoridad: autoridad || '',
        participantes: participantesValidos,
      }).catch(() => null),
      esAutoridad
        ? expedientesApi.asignarInvestigadores(expedienteId, ids).catch(() => null)
        : expedientesApi.asignarAutoridades(expedienteId, ids).catch(() => null),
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

  const etiquetaRol = esAutoridad ? 'Investigadores' : 'Autoridades Indígenas';
  const placeholderBusqueda = esAutoridad
    ? 'Buscar investigador por nombre...'
    : 'Buscar usuario Autoridad Indígena por nombre...';
  const chipColor = esAutoridad ? '#DBEAFE' : '#EDE9FE';
  const chipTextColor = esAutoridad ? '#1D4ED8' : '#4C1D95';
  const chipIconColor = esAutoridad ? '#2563EB' : '#7C3AED';

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>8. Aval Comunitario / Ejidal / Autoridad Local</h2>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
        Aval y participación de la comunidad
      </p>

      {/* Asignar usuarios con acceso al expediente */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
          {etiquetaRol} con acceso al expediente
        </h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 10 }}>
          Los usuarios asignados podrán ver y editar este expediente.
        </p>

        <div style={{ position: 'relative', marginBottom: 8 }}>
          <input
            className="input"
            placeholder={placeholderBusqueda}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {buscando && (
            <span className="spinner" style={{ position: 'absolute', right: 10, top: 10, width: 14, height: 14 }} />
          )}
        </div>

        {resultados.length > 0 && (
          <div className="card" style={{ padding: 0, marginBottom: 8, border: '1px solid #E5E7EB', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            {resultados.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => agregar(u)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#F3F4F6')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
              >
                <span className="material-icons" style={{ fontSize: 16, color: chipIconColor }}>person</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{u.nombreCompleto}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>@{u.username}{u.comunidad ? ` · ${u.comunidad}` : ''}</div>
                </div>
                <span className="material-icons" style={{ fontSize: 14, marginLeft: 'auto', color: 'var(--color-success)' }}>add_circle</span>
              </button>
            ))}
          </div>
        )}

        {usuariosAsignados.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {usuariosAsignados.map((a) => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: chipColor, borderRadius: 6 }}>
                <span className="material-icons" style={{ fontSize: 16, color: chipIconColor }}>person</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: chipTextColor }}>{a.nombreCompleto}</span>
                  <span style={{ fontSize: 11, color: chipIconColor, marginLeft: 6 }}>@{a.username}</span>
                </div>
                <button type="button" className="btn btn-ghost" style={{ padding: '2px 6px' }} onClick={() => quitar(a.id)}>
                  <span className="material-icons" style={{ fontSize: 14, color: chipIconColor }}>close</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
            Ningún {etiquetaRol.toLowerCase().slice(0, -1)} asignado aún.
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
