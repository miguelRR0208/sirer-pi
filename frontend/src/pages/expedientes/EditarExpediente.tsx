import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import Stepper from '../../components/common/Stepper';
import SeccionDatosGenerales from '../../components/registro/SeccionDatosGenerales';
import SeccionUbicacion from '../../components/registro/SeccionUbicacion';
import SeccionHistoriaOral from '../../components/registro/SeccionHistoriaOral';
import SeccionElementos from '../../components/registro/SeccionElementos';
import SeccionConservacion from '../../components/registro/SeccionConservacion';
import SeccionTecnicos from '../../components/registro/SeccionTecnicos';
import SeccionFichaPDF from '../../components/registro/SeccionFichaPDF';
import type { Expediente } from '../../types';

const PASOS = [
  { label: 'Gral.' },
  { label: 'Ubicación' },
  { label: 'Historia' },
  { label: 'Elementos' },
  { label: 'Conserv.' },
  { label: 'Técnicos' },
  { label: 'Multimedia' },
  { label: 'Ficha PDF' },
];

export default function EditarExpediente() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [paso, setPaso] = useState(0);
  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [secciones, setSecciones] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      expedientesApi.obtener(id),
      expedientesApi.obtenerSecciones(id),
    ])
      .then(([exp, sec]) => { setExpediente(exp); setSecciones(sec); })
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
      await expedientesApi.editarDatosGenerales(id, campos).catch(() => null);
    }
    setPaso(1);
  };

  const handleGuardarBorrador = async (datos: object) => {
    if (!id) return;
    const d = datos as Record<string, any>;
    const campos: Record<string, any> = {};
    for (const [k, v] of Object.entries(d)) {
      if (v !== '' && v !== null && v !== undefined) campos[k] = v;
    }
    if (Object.keys(campos).length > 0) {
      await expedientesApi.editarDatosGenerales(id, campos).catch(() => null);
    }
    navigate(`/expedientes/${id}`);
  };

  const handleSiguiente = () => setPaso((p) => Math.min(p + 1, 7));
  const handleAnterior = () => setPaso((p) => Math.max(p - 1, 0));
  const handleCambiarPaso = (i: number) => setPaso(i);

  const handleFinalizar = () => navigate(`/expedientes/${id}`);

  if (cargando) {
    return <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  if (!expediente || !id) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate(`/expedientes/${id}`)}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Editar Expediente</h1>
        <span style={{ fontSize: 13, color: 'var(--color-text-muted)', marginLeft: 4 }}>— {expediente.nombreLugar}</span>
      </div>

      <div className="card" style={{ paddingTop: 14, paddingBottom: 14 }}>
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
          />
        )}
        {paso === 2 && (
          <SeccionHistoriaOral
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{ historiaRelatos: secciones?.historiaOral?.historiaRelatos }}
          />
        )}
        {paso === 3 && (
          <SeccionElementos
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.elementos}
          />
        )}
        {paso === 4 && (
          <SeccionConservacion
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.conservacion}
          />
        )}
        {paso === 5 && (
          <SeccionTecnicos
            expedienteId={id}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{ datosTecnicos: secciones?.datosTecnicos, aval: secciones?.aval }}
          />
        )}
        {paso === 6 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 7 — Archivos Multimedia</h2>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '32px 24px', textAlign: 'center' }}>
              <span className="material-icons" style={{ fontSize: 40, color: 'var(--color-text-muted)' }}>schedule</span>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Carga de archivos multimedia — Próxima Iteración</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)', background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 6, padding: '8px 16px' }}>
                <strong>CU-18</strong> — Carga de fotos, audio y video: programado para el siguiente sprint
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button type="button" className="btn btn-secondary" onClick={handleAnterior}>Anterior</button>
              <button type="button" className="btn btn-primary" onClick={handleSiguiente}>
                Siguiente: Ficha PDF
                <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
              </button>
            </div>
          </div>
        )}
        {paso === 7 && (
          <SeccionFichaPDF expedienteId={id} onFinalizar={handleFinalizar} onAnterior={handleAnterior} />
        )}
      </div>
    </div>
  );
}
