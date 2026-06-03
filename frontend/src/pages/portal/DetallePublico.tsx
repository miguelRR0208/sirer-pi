import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { portalApi, type DetallePublicoCompleto, type MultimediaPublico } from '../../api/portal';
import { API_BASE } from '../../api/client';

function Campo({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</span>
      <span style={{ fontSize: 13, lineHeight: 1.5 }}>{value}</span>
    </div>
  );
}

function SeccionCard({ titulo, icono, children }: { titulo: string; icono: string; children: React.ReactNode }) {
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-primary)' }}>{icono}</span>
        {titulo}
      </h2>
      {children}
    </div>
  );
}

function GaleriaPublica({ archivos, registroId, titulo }: { archivos: MultimediaPublico[]; registroId: string; titulo?: string }) {
  const [idx, setIdx] = useState(0);
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  useEffect(() => {
    if (modalIdx === null) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setModalIdx(null); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [modalIdx]);

  if (!archivos.length) return null;
  const actual = archivos[idx];
  const esVideo = actual.mimeType.startsWith('video/');
  const esAudio = actual.mimeType.startsWith('audio/');
  const url = `${API_BASE}/catalogo/${registroId}/multimedia/${actual.id}`;

  const soloFotos = archivos.filter((a) => !a.mimeType.startsWith('video/') && !a.mimeType.startsWith('audio/'));

  const abrirModal = () => {
    if (esVideo || esAudio) return;
    const fi = soloFotos.findIndex((f) => f.id === actual.id);
    if (fi !== -1) setModalIdx(fi);
  };

  return (
    <>
      {modalIdx !== null && (
        <div
          onClick={() => setModalIdx(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <button
            onClick={() => setModalIdx(null)}
            style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 40, height: 40, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}
          >
            <span className="material-icons">close</span>
          </button>
          <img
            src={`${API_BASE}/catalogo/${registroId}/multimedia/${soloFotos[modalIdx].id}`}
            alt={soloFotos[modalIdx].nombre}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 4, boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }}
          />
          {soloFotos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); setModalIdx((modalIdx - 1 + soloFotos.length) % soloFotos.length); }}
                style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 44, height: 44, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <span className="material-icons">chevron_left</span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setModalIdx((modalIdx + 1) % soloFotos.length); }}
                style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 44, height: 44, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <span className="material-icons">chevron_right</span>
              </button>
            </>
          )}
          <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center', color: '#ccc', fontSize: 12, pointerEvents: 'none' }}>
            {soloFotos[modalIdx].nombre}{soloFotos.length > 1 ? ` — ${modalIdx + 1} / ${soloFotos.length}` : ''}
          </div>
        </div>
      )}

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
        {titulo && <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 10 }}>{titulo} ({archivos.length})</span>}
        <div style={{ background: '#111', borderRadius: 8, overflow: 'hidden', minHeight: esAudio ? 80 : 260, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          {esVideo && <video key={actual.id} controls style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }} src={url} />}
          {esAudio && <audio key={actual.id} controls style={{ width: '90%' }} src={url} />}
          {!esVideo && !esAudio && (
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-in', width: '100%', height: '100%' }} onClick={abrirModal}>
              <img key={actual.id} src={url} alt={actual.nombre} style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain', display: 'block' }} />
              <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.5)', borderRadius: 4, padding: '3px 7px', display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontSize: 11, pointerEvents: 'none' }}>
                <span className="material-icons" style={{ fontSize: 14 }}>zoom_in</span>
                Ampliar
              </div>
            </div>
          )}
          {archivos.length > 1 && !esAudio && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setIdx((idx - 1 + archivos.length) % archivos.length); }}
                style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: 32, height: 32, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-icons">chevron_left</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); setIdx((idx + 1) % archivos.length); }}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: 32, height: 32, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-icons">chevron_right</span>
              </button>
            </>
          )}
        </div>
        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 4 }}>{actual.nombre}{archivos.length > 1 ? ` — ${idx + 1}/${archivos.length}` : ''}</div>
        {archivos.length > 1 && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 8 }}>
            {archivos.map((a, i) => {
              const esVid = a.mimeType.startsWith('video/');
              const esAud = a.mimeType.startsWith('audio/');
              return (
                <div key={a.id} onClick={() => setIdx(i)}
                  style={{ flexShrink: 0, width: 60, height: 44, borderRadius: 4, overflow: 'hidden', cursor: 'pointer', border: i === idx ? '2px solid var(--color-primary)' : '2px solid transparent', background: '#222', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {esVid && <span className="material-icons" style={{ color: '#fff', fontSize: 20 }}>videocam</span>}
                  {esAud && <span className="material-icons" style={{ color: '#fff', fontSize: 20 }}>music_note</span>}
                  {!esVid && !esAud && <img src={`${API_BASE}/catalogo/${registroId}/multimedia/${a.id}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default function DetallePublico() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [registro, setRegistro] = useState<DetallePublicoCompleto | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    portalApi.obtenerDetalle(id)
      .then(setRegistro)
      .catch(() => setError(true));
  }, [id]);

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <header className="portal-header">
          <span className="portal-brand">SIRER-PI</span>
          <div style={{ flex: 1 }} />
          <nav className="portal-nav">
            <a onClick={() => navigate('/portal')}>Inicio</a>
            <a onClick={() => navigate('/portal/catalogo')}>Catálogo</a>
          </nav>
        </header>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
          <span className="material-icons" style={{ fontSize: 40, color: 'var(--color-text-muted)' }}>search_off</span>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Registro no encontrado o no disponible.</p>
          <button className="btn btn-secondary" onClick={() => navigate('/portal/catalogo')}>Volver al catálogo</button>
        </div>
      </div>
    );
  }

  if (!registro) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  const tipoLabel = registro.tipoEspacioPersonalizado || registro.tipoEspacio || '';
  const multimedia = registro.multimedia ?? [];
  const fotosPublicas = multimedia.filter((a) =>
    (a.mimeType.startsWith('image/') || a.tipo === 'foto') &&
    a.tipo !== 'ficha_pdf' &&
    a.seccion !== 'ubicacion' &&
    a.seccion !== 'croquis',
  );
  const audiosVideos = multimedia.filter((a) =>
    a.mimeType.startsWith('audio/') || a.mimeType.startsWith('video/') ||
    a.tipo === 'audio' || a.tipo === 'video',
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="portal-header">
        <span className="portal-brand">SIRER-PI</span>
        <div style={{ flex: 1 }} />
        <nav className="portal-nav">
          <a onClick={() => navigate('/portal')}>Inicio</a>
          <a onClick={() => navigate('/portal/catalogo')}>Catálogo</a>
        </nav>
      </header>

      {/* Breadcrumb */}
      <div style={{ height: 40, background: '#F9FAFB', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 8, fontSize: 12, color: 'var(--color-text-muted)' }}>
        <span style={{ cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => navigate('/portal')}>Inicio</span>
        <span>›</span>
        <span style={{ cursor: 'pointer', color: 'var(--color-primary)' }} onClick={() => navigate('/portal/catalogo')}>Catálogo</span>
        <span>›</span>
        <span>{registro.nombreLugar}</span>
      </div>

      <div style={{ flex: 1, padding: '32px 40px', maxWidth: 960, margin: '0 auto', width: '100%' }}>

        {/* Encabezado */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <button className="btn-icon" onClick={() => navigate('/portal/catalogo')}>
              <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-text-secondary)' }}>arrow_back</span>
            </button>
            <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{registro.nombreLugar}</h1>
            {registro.alias && (
              <span style={{ fontSize: 13, color: 'var(--color-text-muted)', fontStyle: 'italic' }}>({registro.alias})</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', paddingLeft: 44 }}>
            {tipoLabel && (
              <span className="badge" style={{ background: '#EDE9FE', color: '#7C3AED' }}>{tipoLabel}</span>
            )}
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              <span className="material-icons" style={{ fontSize: 14, verticalAlign: 'middle' }}>people</span> {registro.puebloOriginario}
            </span>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              <span className="material-icons" style={{ fontSize: 14, verticalAlign: 'middle' }}>location_on</span> {registro.comunidad}
            </span>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Folio: {registro.folio}</span>
          </div>
        </div>

        {/* Aviso de datos protegidos */}
        <div className="alert alert-info" style={{ marginBottom: 20, fontSize: 12 }}>
          <span className="material-icons" style={{ fontSize: 15 }}>security</span>
          Los datos geográficos precisos, coordenadas y la ficha técnica con firmas y sellos de autoridades tradicionales no son accesibles al público para proteger la integridad cultural del sitio.
        </div>

        {/* Sección 1 — Datos Generales */}
        <SeccionCard titulo="Datos Generales" icono="info">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Campo label="Pueblo Originario" value={registro.puebloOriginario} />
            <Campo label="Comunidad" value={registro.comunidad} />
            <Campo label="Núcleo Agrario" value={registro.nucleoAgrario} />
            <Campo label="No. de Levantamiento" value={registro.folio} />
            <Campo label="Tipo de Espacio Sagrado" value={tipoLabel} />
            <Campo label="Fecha de Registro" value={new Date(registro.fechaCreacion).toLocaleDateString('es-MX')} />
            {registro.fechaLevantamiento && (
              <Campo label="Fecha de Levantamiento" value={new Date(registro.fechaLevantamiento).toLocaleDateString('es-MX')} />
            )}
          </div>
          {registro.comoSeLlega && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Cómo se llega</span>
              <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 6 }}>{registro.comoSeLlega}</p>
            </div>
          )}
          <GaleriaPublica archivos={fotosPublicas} registroId={registro.id} titulo="Fotografías del sitio" />
        </SeccionCard>

        {/* Sección 3 — Historia Oral */}
        {registro.historiaOral && (registro.historiaOral.historiaRelatos || registro.historiaOral.informantes.length > 0 || registro.historiaOral.rituales.length > 0) ? (
          <SeccionCard titulo="Historia Oral y Conocimiento Tradicional" icono="history_edu">
            {registro.historiaOral.historiaRelatos && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Relato histórico</span>
                <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 6 }}>{registro.historiaOral.historiaRelatos}</p>
              </div>
            )}

            {registro.historiaOral.informantes.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Informantes ({registro.historiaOral.informantes.length})
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {registro.historiaOral.informantes.map((inf, i) => (
                    <div key={i} style={{ display: 'flex', gap: 16, padding: '8px 12px', background: '#F9FAFB', borderRadius: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{inf.nombre}</span>
                      {inf.procedencia && <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{inf.procedencia}</span>}
                      {inf.cargoRol && <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{inf.cargoRol}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {registro.historiaOral.rituales.length > 0 && (
              <div>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Rituales y prácticas ({registro.historiaOral.rituales.length})
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                  {registro.historiaOral.rituales.map((rit, i) => (
                    <div key={i} style={{ padding: '10px 12px', background: '#F9FAFB', borderRadius: 6, borderLeft: '3px solid var(--color-primary)' }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{rit.nombre}</span>
                        <span className="badge" style={{ background: '#FEF3C7', color: '#92400E', fontSize: 10 }}>
                          {rit.tipoPersonalizado || rit.tipo}
                        </span>
                        {rit.temporalidad && <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{rit.temporalidad}</span>}
                      </div>
                      {rit.descripcion && <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.5 }}>{rit.descripcion}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <GaleriaPublica archivos={audiosVideos} registroId={registro.id} titulo="Grabaciones de audio y video" />
          </SeccionCard>
        ) : null}

        {/* Sección 4 — Elementos Físicos */}
        {registro.elementos.length > 0 && (
          <SeccionCard titulo="Elementos Físicos del Espacio" icono="landscape">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {registro.elementos.map((el, i) => (
                <div key={i} style={{ padding: '12px 14px', background: '#F9FAFB', borderRadius: 6, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Campo label="Tipo" value={el.tipo} />
                  <Campo label="Forma" value={el.forma.replace(/_/g, ' ')} />
                  <Campo label="Ancestro / Deidad" value={el.ancestroDeidad} />
                  <Campo label="Uso del lugar" value={el.usoLugar} />
                  {el.caracteristicas && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <Campo label="Características" value={el.caracteristicas} />
                    </div>
                  )}
                  {el.elementosLugar && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <Campo label="Elementos del lugar" value={el.elementosLugar} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SeccionCard>
        )}

        {/* Sección 5 — Conservación */}
        {registro.conservacion && (registro.conservacion.danosHumanos || registro.conservacion.danosNaturales || registro.conservacion.riesgosHumanos || registro.conservacion.riesgosNaturales) && (
          <SeccionCard titulo="Estado de Conservación y Riesgos" icono="warning_amber">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Campo label="Daños por causas humanas" value={registro.conservacion.danosHumanos} />
              <Campo label="Daños por causas naturales" value={registro.conservacion.danosNaturales} />
              <Campo label="Riesgos humanos" value={registro.conservacion.riesgosHumanos} />
              <Campo label="Riesgos naturales" value={registro.conservacion.riesgosNaturales} />
            </div>
          </SeccionCard>
        )}


      </div>

      <footer className="portal-footer">
        <span>© 2025 INAH — Sistema de Registro de Rutas y Sitios Sagrados</span>
        <span style={{ color: '#8B1A1A' }}>Información pública</span>
      </footer>
    </div>
  );
}
