import { useEffect, useState } from 'react';
import { expedientesApi } from '../../api/expedientes';

type ExpedienteResumen = {
  id: string;
  folio: string;
  nombreLugar: string;
  comunidad: string;
  puebloOriginario: string;
  estado: string;
  fechaCreacion: string;
};

const SECCIONES_DISPONIBLES = [
  { id: 'datosGenerales', label: '1. Datos Generales' },
  { id: 'ubicacion',      label: '2. Ubicación Geográfica' },
  { id: 'historiaOral',   label: '3. Historia Oral y Rituales' },
  { id: 'elementos',      label: '4. Conformación (Elementos físicos)' },
  { id: 'conservacion',   label: '6. Estado de Conservación' },
  { id: 'datosTecnicos',  label: '7. Datos Técnicos del Levantamiento' },
];

export default function ExportarCatalogo() {
  const [expedientes, setExpedientes] = useState<ExpedienteResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const [seleccionado, setSeleccionado] = useState<ExpedienteResumen | null>(null);
  const [seccionesSeleccionadas, setSeccionesSeleccionadas] = useState<string[]>(
    SECCIONES_DISPONIBLES.map((s) => s.id),
  );
  const [incluirArchivos, setIncluirArchivos] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    expedientesApi
      .misExpedientes()
      .then((data) => setExpedientes(data))
      .catch(() => setErrorCarga('No se pudieron cargar los expedientes. Recarga la página.'))
      .finally(() => setCargando(false));
  }, []);

  const toggleSeccion = (id: string) => {
    setSeccionesSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const handleExportar = async () => {
    if (!seleccionado) return;
    if (seccionesSeleccionadas.length === 0) {
      setError('Selecciona al menos una sección para exportar.');
      return;
    }
    setExportando(true);
    setError('');
    setMensaje('');
    try {
      const blob = await expedientesApi.exportarCatalogo(
        seleccionado.id,
        seccionesSeleccionadas,
        incluirArchivos,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const nombreBase = `${seleccionado.folio}_${seleccionado.nombreLugar.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40)}`;
      a.download = incluirArchivos ? `${nombreBase}.zip` : `${nombreBase}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMensaje('Exportación completada. El archivo se está descargando.');
    } catch (err: any) {
      let mensajeError = 'Error al generar el archivo. Inténtalo de nuevo.';
      try {
        const blob: Blob | undefined = err?.response?.data;
        if (blob instanceof Blob) {
          const text = await blob.text();
          const json = JSON.parse(text);
          if (json?.message) {
            mensajeError = Array.isArray(json.message)
              ? json.message.join(', ')
              : String(json.message);
          }
        }
      } catch { /* mantener mensaje genérico si no se puede parsear */ }
      setError(mensajeError);
    } finally {
      setExportando(false);
    }
  };

  const expedientesFiltrados = expedientes.filter((e) => {
    const q = busqueda.toLowerCase();
    return (
      !q ||
      e.folio.toLowerCase().includes(q) ||
      e.nombreLugar.toLowerCase().includes(q) ||
      e.comunidad.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Exportar Expediente</h1>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: '6px 0 0' }}>
          Selecciona un expediente, elige las secciones a incluir y descarga el archivo Excel o un ZIP con los archivos multimedia.
        </p>
      </div>

      {/* Paso 1: Lista de expedientes */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Paso 1 — Selecciona el expediente</h3>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{expedientesFiltrados.length} expediente(s)</span>
        </div>

        <input
          type="text"
          className="form-control"
          placeholder="Filtrar por folio, nombre o comunidad…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ marginBottom: 12, fontSize: 13 }}
        />

        {cargando ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--color-text-muted)', fontSize: 13 }}>
            <span className="spinner" style={{ width: 18, height: 18 }} />
          </div>
        ) : errorCarga ? (
          <div className="alert alert-error" style={{ fontSize: 13 }}>{errorCarga}</div>
        ) : expedientesFiltrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--color-text-muted)', fontSize: 13 }}>
            No hay expedientes disponibles.
          </div>
        ) : (
          <div style={{ maxHeight: 340, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {expedientesFiltrados.map((exp) => {
              const activo = seleccionado?.id === exp.id;
              return (
                <button
                  key={exp.id}
                  onClick={() => { setSeleccionado(exp); setError(''); setMensaje(''); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: activo ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    background: activo ? 'rgba(139,26,26,0.06)' : 'var(--color-bg)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                  }}
                >
                  <span
                    style={{
                      width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                      border: activo ? '5px solid var(--color-primary)' : '2px solid var(--color-border)',
                      background: 'white',
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{exp.nombreLugar}</span>
                      <span style={{
                        fontSize: 11, padding: '1px 7px', borderRadius: 99,
                        background: exp.estado === 'Completo' ? '#D1FAE5' : '#FEF3C7',
                        color: exp.estado === 'Completo' ? '#065F46' : '#92400E',
                      }}>{exp.estado}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                      {exp.folio} · {exp.comunidad} · {exp.puebloOriginario}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Paso 2: Opciones de exportación (solo visible al seleccionar) */}
      {seleccionado && (
        <>
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Paso 2 — Secciones a incluir</h3>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 14px' }}>
              Expediente seleccionado: <strong>{seleccionado.folio} — {seleccionado.nombreLugar}</strong>
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, fontStyle: 'italic', color: 'var(--color-text-muted)' }}>
                <input
                  type="checkbox"
                  checked={seccionesSeleccionadas.length === SECCIONES_DISPONIBLES.length}
                  onChange={(e) =>
                    setSeccionesSeleccionadas(e.target.checked ? SECCIONES_DISPONIBLES.map((s) => s.id) : [])
                  }
                  style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                />
                Seleccionar todas
              </label>
              <hr style={{ margin: '2px 0', borderColor: 'var(--color-border)' }} />
              {SECCIONES_DISPONIBLES.map((sec) => (
                <label key={sec.id} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={seccionesSeleccionadas.includes(sec.id)}
                    onChange={() => toggleSeccion(sec.id)}
                    style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                  />
                  {sec.label}
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Paso 3 — Archivos adjuntos</h3>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={incluirArchivos}
                onChange={(e) => setIncluirArchivos(e.target.checked)}
                style={{ width: 16, height: 16, cursor: 'pointer', marginTop: 2, accentColor: 'var(--color-primary)', flexShrink: 0 }}
              />
              <div>
                <span style={{ fontSize: 13 }}>Descargar también los archivos multimedia comprimidos en ZIP</span>
                <p style={{ fontSize: 11, color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
                  El ZIP incluirá el Excel más todas las imágenes, audios y videos del expediente organizados por sección. La ficha PDF <strong>no</strong> se incluye.
                </p>
              </div>
            </label>
          </div>

          {error && (
            <div className="alert alert-error">
              <span className="material-icons" style={{ fontSize: 16 }}>error_outline</span>
              {error}
            </div>
          )}
          {mensaje && (
            <div className="alert alert-success" style={{ background: '#F0FDF4', border: '1px solid #A7F3D0', color: '#065F46' }}>
              <span className="material-icons" style={{ fontSize: 16, color: '#059669' }}>check_circle</span>
              {mensaje}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-primary"
              onClick={handleExportar}
              disabled={exportando || seccionesSeleccionadas.length === 0}
            >
              {exportando ? (
                <><span className="spinner" style={{ width: 14, height: 14 }} /> Generando...</>
              ) : (
                <>
                  <span className="material-icons" style={{ fontSize: 16 }}>
                    {incluirArchivos ? 'folder_zip' : 'table_view'}
                  </span>
                  {incluirArchivos ? 'Exportar Excel + ZIP' : 'Exportar Excel'}
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
