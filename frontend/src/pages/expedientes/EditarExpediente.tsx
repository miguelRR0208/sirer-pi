import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import { usuariosApi } from '../../api/usuarios';
import Stepper from '../../components/common/Stepper';
import SeccionDatosGenerales from '../../components/registro/SeccionDatosGenerales';
import SeccionUbicacion from '../../components/registro/SeccionUbicacion';
import SeccionHistoriaOral from '../../components/registro/SeccionHistoriaOral';
import SeccionElementos from '../../components/registro/SeccionElementos';
import SeccionCroquis from '../../components/registro/SeccionCroquis';
import SeccionConservacion from '../../components/registro/SeccionConservacion';
import SeccionTecnicos from '../../components/registro/SeccionTecnicos';
import SeccionAval from '../../components/registro/SeccionAval';
import SeccionFichaPDF from '../../components/registro/SeccionFichaPDF';
import type { Expediente } from '../../types';

const PASOS = [
  { label: '1. Datos Generales' },
  { label: '2. Ubicación' },
  { label: '3. Uso Social' },
  { label: '4. Conformación' },
  { label: '5. Cartografía' },
  { label: '6. Conservación' },
  { label: '7. Info. Técnica' },
  { label: '8. Aval' },
  { label: '9. Ficha PDF' },
];

interface UsuarioAsignado {
  id: string;
  nombreCompleto: string;
  username: string;
  comunidad?: string;
  rol?: string;
}

export default function EditarExpediente() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [paso, setPaso] = useState(0);
  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [secciones, setSecciones] = useState<any>(null);
  const [usuariosConAcceso, setUsuariosConAcceso] = useState<UsuarioAsignado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [revirtiendo, setRevirtiendo] = useState(false);

  const cargarUsuariosConAcceso = async (exp: Expediente) => {
    const ids = [
      ...((exp as any).investigadoresAsignados ?? []),
      ...((exp as any).autoridadesAsignadas ?? []),
    ].filter(Boolean);
    if (ids.length === 0) { setUsuariosConAcceso([]); return; }
    try {
      const res = await usuariosApi.buscarPorIds(ids);
      setUsuariosConAcceso(res.resultados);
    } catch {
      setUsuariosConAcceso([]);
    }
  };

  useEffect(() => {
    if (!id) return;
    Promise.all([
      expedientesApi.obtener(id),
      expedientesApi.obtenerSecciones(id),
    ])
      .then(([exp, sec]) => {
        setExpediente(exp);
        setSecciones(sec);
        cargarUsuariosConAcceso(exp);
      })
      .catch(() => navigate('/expedientes'))
      .finally(() => setCargando(false));
  }, [id]);

  const handleGuardarDatosGenerales = async (datos: object) => {
    if (!id) return;
    setError('');
    const d = datos as Record<string, any>;
    const campos: Record<string, any> = {};
    for (const [k, v] of Object.entries(d)) {
      if (v !== '' && v !== null && v !== undefined) campos[k] = v;
    }
    if (Object.keys(campos).length > 0) {
      try {
        await expedientesApi.editarDatosGenerales(id, campos);
      } catch (e: any) {
        setError(e?.response?.data?.mensaje ?? 'Error al guardar los datos generales');
        return;
      }
    }
    setPaso(1);
  };

  const handleGuardarBorrador = async (datos: object) => {
    if (!id) return;
    setError('');
    const d = datos as Record<string, any>;
    const campos: Record<string, any> = {};
    for (const [k, v] of Object.entries(d)) {
      if (v !== '' && v !== null && v !== undefined) campos[k] = v;
    }
    if (Object.keys(campos).length > 0) {
      try {
        await expedientesApi.editarDatosGenerales(id, campos);
      } catch (e: any) {
        setError(e?.response?.data?.mensaje ?? 'Error al guardar los datos generales');
        return;
      }
    }
    navigate(`/expedientes/${id}`);
  };

  const handleRevertirBorrador = async () => {
    if (!id) return;
    setRevirtiendo(true);
    try {
      await expedientesApi.revertirBorrador(id);
      const exp = await expedientesApi.obtener(id);
      setExpediente(exp);
    } catch (e: any) {
      setError(e?.response?.data?.mensaje ?? 'No se pudo revertir a Borrador');
    } finally {
      setRevirtiendo(false);
    }
  };

  const handleSiguiente = () => setPaso((p) => Math.min(p + 1, 8));
  const handleAnterior = () => setPaso((p) => Math.max(p - 1, 0));
  const handleCambiarPaso = (i: number) => setPaso(i);
  const handleFinalizar = () => navigate(`/expedientes/${id}`);

  if (cargando) {
    return <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  if (!expediente || !id) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button className="btn-icon" onClick={() => navigate(`/expedientes/${id}`)}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Editar Expediente</h1>
        <span style={{ fontSize: 13, color: 'var(--color-text-muted)', marginLeft: 4 }}>— {expediente.nombreLugar}</span>
        <div style={{ flex: 1 }} />
        {expediente.estado === 'Completo' && (
          <button
            className="btn btn-secondary"
            style={{ fontSize: 12, color: '#B45309', borderColor: '#FDE68A' }}
            onClick={handleRevertirBorrador}
            disabled={revirtiendo}
          >
            {revirtiendo ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <span className="material-icons" style={{ fontSize: 14 }}>undo</span>}
            Regresar a Borrador
          </button>
        )}
      </div>

      <div className="card" style={{ paddingTop: 14, paddingBottom: 14, overflowX: 'auto' }}>
        <Stepper pasos={PASOS} actual={paso} onCambiar={handleCambiarPaso} />
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
          {error}
        </div>
      )}

      <div className="card">
        {paso === 0 && (
          <SeccionDatosGenerales
            onGuardar={handleGuardarDatosGenerales}
            onGuardarBorrador={handleGuardarBorrador}
            initialData={{ ...expediente, tipoEspacio: expediente.tipoEspacio ?? undefined }}
          />
        )}
        {paso === 1 && (
          <SeccionUbicacion
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.ubicacion ?? undefined}
          />
        )}
        {paso === 2 && (
          <SeccionHistoriaOral
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{
              historiaRelatos: secciones?.historiaOral?.historiaRelatos,
              informantes: secciones?.historiaOral?.informantes,
              rituales: secciones?.historiaOral?.rituales,
            }}
          />
        )}
        {paso === 3 && (
          <SeccionElementos
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.elementos}
            initialDescripcion={secciones?.descripcionConformacion ?? null}
          />
        )}
        {paso === 4 && (
          <SeccionCroquis
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
          />
        )}
        {paso === 5 && (
          <SeccionConservacion
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.conservacion}
          />
        )}
        {paso === 6 && (
          <SeccionTecnicos
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{ datosTecnicos: secciones?.datosTecnicos }}
          />
        )}
        {paso === 7 && (
          <SeccionAval
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{
              autoridad: secciones?.aval?.autoridad,
              participantes: secciones?.aval?.participantes,
              usuariosConAcceso,
            }}
          />
        )}
        {paso === 8 && (
          <SeccionFichaPDF expedienteId={id} onFinalizar={handleFinalizar} onAnterior={handleAnterior} />
        )}
      </div>
    </div>
  );
}
