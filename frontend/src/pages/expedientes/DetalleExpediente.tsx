import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import type { Expediente } from '../../types';

const TABS = ['Datos Generales', 'Ubicación', 'Historia Oral', 'Elementos', 'Conservación', 'Multimedia', 'Técnicos / Aval'];

export default function DetalleExpediente() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [tabActiva, setTabActiva] = useState(0);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    if (!id) return;
    expedientesApi.obtener(id).then(setExpediente).catch(() => navigate('/expedientes'));
  }, [id]);

  const handleEliminar = async () => {
    if (!id) return;
    setEliminando(true);
    await expedientesApi.eliminar(id).catch(() => null);
    navigate('/expedientes');
  };

  if (!expediente) {
    return <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate('/expedientes')}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700, flex: 1 }}>{expediente.nombreLugar}</h1>
        <Badge estado={expediente.estado} />
        <div style={{ flex: 1 }} />
        <button
          className="btn btn-secondary"
          onClick={() => navigate(`/expedientes/${id}/editar`)}
        >
          <span className="material-icons" style={{ fontSize: 14 }}>edit</span>
          Editar
        </button>
        <button
          className="btn btn-danger"
          onClick={() => setConfirmarEliminar(true)}
        >
          <span className="material-icons" style={{ fontSize: 14 }}>delete</span>
          Eliminar
        </button>
      </div>

      <div className="tabs">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            className={`tab-btn${tabActiva === i ? ' active' : ''}`}
            onClick={() => setTabActiva(i)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="card">
        {tabActiva === 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {[
              { label: 'Nombre del Lugar', value: expediente.nombreLugar },
              { label: 'Nombre Originario', value: expediente.nombreOriginario || '—' },
              { label: 'Comunidad', value: expediente.comunidad },
              { label: 'Municipio', value: expediente.municipio || '—' },
              { label: 'Tipo de Espacio Sagrado', value: expediente.tipoEspacioSagrado.replace('_', ' ') },
              { label: 'Fecha de Levantamiento', value: expediente.fechaLevantamiento ? new Date(expediente.fechaLevantamiento).toLocaleDateString('es-MX') : '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</span>
                <span style={{ fontSize: 14 }}>{value}</span>
              </div>
            ))}
            {expediente.descripcion && (
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Cómo se llega</span>
                <span style={{ fontSize: 14, lineHeight: 1.6 }}>{expediente.descripcion}</span>
              </div>
            )}
          </div>
        )}
        {tabActiva !== 0 && (
          <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 32, fontSize: 13 }}>
            Sección en construcción.
          </div>
        )}
      </div>

      {confirmarEliminar && (
        <Modal titulo="Confirmar Eliminación" onCerrar={() => setConfirmarEliminar(false)}>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 24, fontSize: 14 }}>
            ¿Estás seguro de que deseas eliminar el expediente <strong>{expediente.nombreLugar}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setConfirmarEliminar(false)}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={handleEliminar} disabled={eliminando}>
              {eliminando ? <span className="spinner" style={{ width: 14, height: 14 }} /> : null}
              Eliminar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
