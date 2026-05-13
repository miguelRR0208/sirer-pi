import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expedientesApi } from '../../api/expedientes';
import type { Expediente, VisibilidadSeccion } from '../../types';

interface SeccionConfig {
  key: string;
  label: string;
  icon: string;
  defecto: VisibilidadSeccion;
}

const SECCIONES: SeccionConfig[] = [
  { key: 'datosGenerales', label: 'Datos Generales', icon: 'map_pin_alt', defecto: 'Publica' },
  { key: 'ubicacion', label: 'Ubicación Geográfica (sin coordenadas exactas)', icon: 'map', defecto: 'Publica' },
  { key: 'historiaOral', label: 'Historia Oral y Rituales', icon: 'menu_book', defecto: 'Restringida' },
  { key: 'elementosNaturales', label: 'Elementos Naturales', icon: 'forest', defecto: 'Restringida' },
  { key: 'multimedia', label: 'Multimedia (fotos, audio, video)', icon: 'perm_media', defecto: 'Publica' },
  { key: 'conservacion', label: 'Estado de Conservación y Riesgos', icon: 'shield', defecto: 'Publica' },
  { key: 'datosTecnicos', label: 'Datos Técnicos / Aval Comunitario', icon: 'assignment', defecto: 'Restringida' },
];

export default function ClasificarVisibilidad() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [visibilidad, setVisibilidad] = useState<Record<string, VisibilidadSeccion>>(() =>
    Object.fromEntries(SECCIONES.map((s) => [s.key, s.defecto]))
  );
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (id) expedientesApi.obtener(id).then(setExpediente).catch(() => navigate('/expedientes'));
  }, [id]);

  const toggle = (key: string) =>
    setVisibilidad((v) => ({ ...v, [key]: v[key] === 'Publica' ? 'Restringida' : 'Publica' }));

  const handleGuardar = async () => {
    if (!id) return;
    setGuardando(true);
    await expedientesApi.clasificarVisibilidad(id, visibilidad).catch(() => null);
    setGuardando(false);
    navigate(`/expedientes/${id}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 780 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="btn-icon" onClick={() => navigate(`/expedientes/${id}`)}>
          <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Clasificar Visibilidad del Expediente</h1>
      </div>

      {expediente && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#ECFDF5', border: '1px solid #6EE7B7', borderRadius: 6, padding: '10px 16px', fontSize: 12, color: '#065F46' }}>
          <span className="material-icons" style={{ fontSize: 16 }}>description</span>
          Expediente: {expediente.nombreLugar} — {expediente.folio} | Comunidad: {expediente.comunidad}
        </div>
      )}

      <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
        Selecciona la visibilidad de cada sección. Las secciones marcadas como <strong>Público</strong> serán visibles en el Portal General.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {SECCIONES.map((s) => {
          const esPublica = visibilidad[s.key] === 'Publica';
          return (
            <div key={s.key} style={{
              display: 'flex', alignItems: 'center', gap: 12, height: 52,
              background: '#fff', borderRadius: 6, border: '1px solid var(--color-border)', padding: '0 16px',
            }}>
              <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-text-muted)' }}>{s.icon}</span>
              <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{s.label}</span>
              <button
                onClick={() => toggle(s.key)}
                className="badge"
                style={{
                  background: esPublica ? '#D1FAE5' : '#F3F4F6',
                  color: esPublica ? '#065F46' : '#6B7280',
                  cursor: 'pointer', padding: '4px 12px',
                }}
              >
                <span className="material-icons" style={{ fontSize: 12, marginRight: 4 }}>{esPublica ? 'visibility' : 'visibility_off'}</span>
                {esPublica ? 'Público' : 'Restringido'}
              </button>
              <button
                onClick={() => setVisibilidad((v) => ({ ...v, [s.key]: 'Restringida' }))}
                className="badge"
                style={{ background: '#FEE2E2', color: '#991B1B', cursor: 'pointer', padding: '4px 12px' }}
              >
                <span className="material-icons" style={{ fontSize: 12, marginRight: 4 }}>lock</span>
                Confidencial
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button className="btn btn-secondary" onClick={() => navigate(`/expedientes/${id}`)}>Cancelar</button>
        <button className="btn btn-primary" onClick={handleGuardar} disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          <span className="material-icons" style={{ fontSize: 16 }}>check</span>
          Guardar configuración
        </button>
      </div>
    </div>
  );
}
