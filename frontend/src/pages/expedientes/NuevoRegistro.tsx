import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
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

export default function NuevoRegistro() {
  const navigate = useNavigate();
  const { id: idEdicion } = useParams<{ id: string }>();
  const modoEdicion = !!idEdicion;
  const [paso, setPaso] = useState(0);
  const [expedienteId, setExpedienteId] = useState<string | null>(idEdicion ?? null);
  const [secciones, setSecciones] = useState<any>(null);
  const [datosGeneralesBase, setDatosGeneralesBase] = useState<object | null>(null);
  const [error, setError] = useState('');
  const [creando, setCreando] = useState(false);

  const refrescarSecciones = async (id: string) => {
    const sec = await expedientesApi.obtenerSecciones(id).catch(() => null);
    if (sec) setSecciones(sec);
  };

  const handleCrear = async (datos: object) => {
    if (creando) return;
    setCreando(true);
    setError('');
    setDatosGeneralesBase(datos);
    try {
      const d = datos as Record<string, any>;
      const exp = await expedientesApi.crear({
        puebloOriginario: d.puebloOriginario,
        comunidad: d.comunidad,
        nombreLugar: d.nombreLugar,
      });
      setExpedienteId(exp.id);
      const adicionales: Record<string, any> = {};
      if (d.nucleoAgrario) adicionales.nucleoAgrario = d.nucleoAgrario;
      if (d.numeroLevantamiento) adicionales.numeroLevantamiento = d.numeroLevantamiento;
      if (d.fechaLevantamiento) adicionales.fechaLevantamiento = d.fechaLevantamiento;
      if (d.tipoEspacio) adicionales.tipoEspacio = d.tipoEspacio;
      if (d.tipoEspacioPersonalizado) adicionales.tipoEspacioPersonalizado = d.tipoEspacioPersonalizado;
      if (d.alias) adicionales.alias = d.alias;
      if (d.comoSeLlega) adicionales.comoSeLlega = d.comoSeLlega;
      if (Object.keys(adicionales).length > 0) {
        await expedientesApi.editarDatosGenerales(exp.id, adicionales).catch(() => null);
      }
      await refrescarSecciones(exp.id);
      setPaso(1);
    } catch {
      setError('Error al guardar el registro. Intenta de nuevo.');
    } finally {
      setCreando(false);
    }
  };

  const handleSiguiente = async () => {
    if (expedienteId) await refrescarSecciones(expedienteId);
    setPaso((p) => Math.min(p + 1, 8));
  };

  const handleAnterior = async () => {
    if (expedienteId) await refrescarSecciones(expedienteId);
    setPaso((p) => Math.max(p - 1, 0));
  };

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
            onGuardar={modoEdicion ? async (d) => { await handleGuardarBorrador(d); } : handleCrear}
            onGuardarBorrador={modoEdicion ? handleGuardarBorrador : undefined}
            initialData={datosGeneralesBase as any ?? undefined}
          />
        )}
        {paso === 1 && expedienteId && (
          <SeccionUbicacion
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.ubicacion ?? undefined}
          />
        )}
        {paso === 2 && expedienteId && (
          <SeccionHistoriaOral
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{
              historiaRelatos: secciones?.historiaOral?.historiaRelatos,
              informantes: secciones?.historiaOral?.informantes,
              rituales: secciones?.historiaOral?.rituales,
            }}
          />
        )}
        {paso === 3 && expedienteId && (
          <SeccionElementos
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.elementos}
            initialDescripcion={secciones?.descripcionConformacion ?? null}
          />
        )}
        {paso === 4 && expedienteId && (
          <SeccionCroquis
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
          />
        )}
        {paso === 5 && expedienteId && (
          <SeccionConservacion
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={secciones?.conservacion}
          />
        )}
        {paso === 6 && expedienteId && (
          <SeccionTecnicos
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{ datosTecnicos: secciones?.datosTecnicos }}
          />
        )}
        {paso === 7 && expedienteId && (
          <SeccionAval
            expedienteId={expedienteId}
            onSiguiente={handleSiguiente}
            onAnterior={handleAnterior}
            initialData={{
              autoridad: secciones?.aval?.autoridad,
              participantes: secciones?.aval?.participantes,
              usuariosConAcceso: [],
            }}
          />
        )}
        {paso === 8 && expedienteId && (
          <SeccionFichaPDF expedienteId={expedienteId} onFinalizar={handleFinalizar} onAnterior={handleAnterior} />
        )}
        {paso > 0 && !expedienteId && (
          <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
            Completa la Sección 1 primero.
          </div>
        )}
      </div>
    </div>
  );
}
