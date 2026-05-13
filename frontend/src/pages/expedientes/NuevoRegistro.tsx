import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import Stepper from '../../components/common/Stepper';
import SeccionDatosGenerales from '../../components/registro/SeccionDatosGenerales';
import SeccionUbicacion from '../../components/registro/SeccionUbicacion';
import SeccionHistoriaOral from '../../components/registro/SeccionHistoriaOral';
import SeccionElementos from '../../components/registro/SeccionElementos';
import SeccionConservacion from '../../components/registro/SeccionConservacion';
import SeccionTecnicos from '../../components/registro/SeccionTecnicos';
import SeccionMultimedia from '../../components/registro/SeccionMultimedia';
import SeccionFichaPDF from '../../components/registro/SeccionFichaPDF';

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

export default function NuevoRegistro() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState(0);
  const [expedienteId, setExpedienteId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleCrear = async (datos: object) => {
    setError('');
    try {
      const exp = await expedientesApi.crear(datos);
      setExpedienteId(exp.id);
      setPaso(1);
    } catch {
      setError('Error al guardar el registro. Intenta de nuevo.');
    }
  };

  const handleSiguiente = () => setPaso((p) => Math.min(p + 1, 7));
  const handleAnterior = () => setPaso((p) => Math.max(p - 1, 0));

  const handleFinalizar = () => {
    if (expedienteId) navigate(`/expedientes/${expedienteId}`);
    else navigate('/expedientes');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate('/expedientes')}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Nuevo Registro de Espacio Sagrado</h1>
      </div>

      <div className="card" style={{ paddingTop: 14, paddingBottom: 14 }}>
        <Stepper pasos={PASOS} actual={paso} />
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
          {error}
        </div>
      )}

      <div className="card">
        {paso === 0 && <SeccionDatosGenerales onGuardar={handleCrear} />}
        {paso === 1 && expedienteId && <SeccionUbicacion expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 2 && expedienteId && <SeccionHistoriaOral expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 3 && expedienteId && <SeccionElementos expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 4 && expedienteId && <SeccionConservacion expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 5 && expedienteId && <SeccionTecnicos expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 6 && expedienteId && <SeccionMultimedia expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 7 && expedienteId && <SeccionFichaPDF expedienteId={expedienteId} onFinalizar={handleFinalizar} onAnterior={handleAnterior} />}
        {paso > 0 && !expedienteId && (
          <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
            Completa la Sección 1 primero.
          </div>
        )}
      </div>
    </div>
  );
}
