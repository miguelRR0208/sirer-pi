import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { rutasApi } from '../../api/rutas';
import Badge from '../../components/common/Badge';
import type { RutaDetalle } from '../../types';

// Fix leaflet default marker icon in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function DetalleRuta() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ruta, setRuta] = useState<RutaDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setCargando(true);
    rutasApi
      .obtener(id)
      .then(setRuta)
      .catch(() => setError('No se pudo cargar la ruta.'))
      .finally(() => setCargando(false));
  }, [id]);

  if (cargando) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  if (error || !ruta) {
    return (
      <div style={{ textAlign: 'center', padding: 48, color: 'var(--color-text-muted)' }}>
        {error || 'Ruta no encontrada.'}
      </div>
    );
  }

  const expedientesConCoordenadas = ruta.expedientes.filter(
    (e) => e.latDecimal !== null && e.lngDecimal !== null,
  );

  const centroMapa: [number, number] =
    expedientesConCoordenadas.length > 0
      ? [
          expedientesConCoordenadas.reduce((s, e) => s + e.latDecimal!, 0) /
            expedientesConCoordenadas.length,
          expedientesConCoordenadas.reduce((s, e) => s + e.lngDecimal!, 0) /
            expedientesConCoordenadas.length,
        ]
      : [22.5, -103.5];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button className="btn-icon" onClick={() => navigate('/rutas')} title="Volver">
          <span className="material-icons">arrow_back</span>
        </button>
        <h1 style={{ fontSize: 22, fontWeight: 700, flex: 1, margin: 0 }}>{ruta.nombre}</h1>
        <button
          className="btn btn-secondary"
          onClick={() => navigate(`/rutas/${ruta.id}/editar`)}
        >
          <span className="material-icons" style={{ fontSize: 16 }}>edit</span>
          Editar
        </button>
      </div>

      {/* Info de la ruta */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 4px' }}>Origen</p>
            <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{ruta.origen}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', color: 'var(--color-text-muted)' }}>
            <span className="material-icons">arrow_forward</span>
          </div>
          <div>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 4px' }}>Destino</p>
            <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{ruta.destino}</p>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 4px' }}>Expedientes</p>
            <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{ruta.expedientes.length}</p>
          </div>
        </div>
      </div>

      {/* Mapa interactivo */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Mapa de la ruta</h2>
        </div>
        {expedientesConCoordenadas.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>
            <span className="material-icons" style={{ fontSize: 36, marginBottom: 8, display: 'block' }}>
              location_off
            </span>
            Ningún expediente de esta ruta tiene coordenadas registradas.
          </div>
        ) : (
          <MapContainer
            center={centroMapa}
            zoom={8}
            style={{ height: 420, width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {expedientesConCoordenadas.map((exp) => (
              <Marker key={exp.id} position={[exp.latDecimal!, exp.lngDecimal!]}>
                <Popup>
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>
                    <strong>{exp.nombreLugar}</strong>
                    <br />
                    {exp.comunidad}
                    <br />
                    <span style={{ fontSize: 11, color: '#666' }}>{exp.folio}</span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>

      {/* Lista de expedientes */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid var(--color-border)' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Expedientes de la ruta</h2>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Nombre del Lugar</th>
                <th>Comunidad</th>
                <th>Estado</th>
                <th>Coordenadas</th>
              </tr>
            </thead>
            <tbody>
              {ruta.expedientes.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>
                    Esta ruta no tiene expedientes asignados.
                  </td>
                </tr>
              )}
              {ruta.expedientes.map((exp) => (
                <tr key={exp.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--color-text-muted)' }}>
                    {exp.folio}
                  </td>
                  <td style={{ fontWeight: 500 }}>{exp.nombreLugar}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{exp.comunidad}</td>
                  <td><Badge estado={exp.estado} /></td>
                  <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                    {exp.latDecimal !== null && exp.lngDecimal !== null
                      ? `${Number(exp.latDecimal).toFixed(5)}, ${Number(exp.lngDecimal).toFixed(5)}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
