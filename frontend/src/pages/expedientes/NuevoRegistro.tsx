import { useState } from 'react';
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
  const { id: idEdicion } = useParams<{ id: string }>();
  const modoEdicion = !!idEdicion;
  const [paso, setPaso] = useState(0);
  const [expedienteId, setExpedienteId] = useState<string | null>(idEdicion ?? null);
  const [error, setError] = useState('');

  const handleCrear = async (datos: object) => {
    setError('');
    try {
      const d = datos as Record<string, any>;
      const exp = await expedientesApi.crear({
        puebloOriginario: d.puebloOriginario,
        comunidad: d.comunidad,
        nombreLugar: d.nombreLugar,
      });
      setExpedienteId(exp.id);
      // Guarda campos adicionales vía PATCH datos-generales
      const adicionales: Record<string, any> = {};
      if (d.nucleoAgrario) adicionales.nucleoAgrario = d.nucleoAgrario;
      if (d.numeroLevantamiento) adicionales.numeroLevantamiento = d.numeroLevantamiento;
      if (d.fechaLevantamiento) adicionales.fechaLevantamiento = d.fechaLevantamiento;
      if (d.tipoEspacio) adicionales.tipoEspacio = d.tipoEspacio;
      if (d.alias) adicionales.alias = d.alias;
      if (d.comoSeLlega) adicionales.comoSeLlega = d.comoSeLlega;
      if (Object.keys(adicionales).length > 0) {
        await expedientesApi.editarDatosGenerales(exp.id, adicionales).catch(() => null);
      }
      setPaso(1);
    } catch {
      setError('Error al guardar el registro. Intenta de nuevo.');
    }
  };

  const handleSiguiente = () => setPaso((p) => Math.min(p + 1, 7));
  const handleAnterior = () => setPaso((p) => Math.max(p - 1, 0));
  const handleCambiarPaso = (i: number) => {
    if (i > 0 && !expedienteId) return;
    setPaso(i);
  };

  const handleFinalizar = () => {
    if (expedienteId) navigate(`/expedientes/${expedienteId}`);
    else navigate('/expedientes');
  };

  const handleGuardarBorrador = async (datos: object) => {
    if (!expedienteId) return;
    const d = datos as Record<string, any>;
    const campos: Record<string, any> = {};
    for (const [k, v] of Object.entries(d)) {
      if (v !== '' && v !== null && v !== undefined) campos[k] = v;
    }
    if (Object.keys(campos).length > 0) {
      await expedientesApi.editarDatosGenerales(expedienteId, campos).catch(() => null);
    }
    navigate(`/expedientes/${expedienteId}`);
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
            onGuardar={modoEdicion ? async (d) => { await handleGuardarBorrador(d); } : handleCrear}
            onGuardarBorrador={modoEdicion ? handleGuardarBorrador : undefined}
          />
        )}
        {paso === 1 && expedienteId && <SeccionUbicacion expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 2 && expedienteId && <SeccionHistoriaOral expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 3 && expedienteId && <SeccionElementos expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 4 && expedienteId && <SeccionConservacion expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 5 && expedienteId && <SeccionTecnicos expedienteId={expedienteId} onSiguiente={handleSiguiente} onAnterior={handleAnterior} />}
        {paso === 6 && expedienteId && (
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
