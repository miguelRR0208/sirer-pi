import { useState } from 'react';
import { expedientesApi } from '../../api/expedientes';

const SECCIONES_DISPONIBLES = [
  { id: 'datosGenerales', label: '1. Datos Generales' },
  { id: 'ubicacion', label: '2. Ubicación Geográfica' },
  { id: 'historiaOral', label: '3. Historia Oral y Rituales' },
  { id: 'elementos', label: '4. Conformación (Elementos físicos)' },
  { id: 'conservacion', label: '6. Estado de Conservación' },
  { id: 'datosTecnicos', label: '7. Datos Técnicos del Levantamiento' },
];

export default function ExportarCatalogo() {
  const [seccionesSeleccionadas, setSeccionesSeleccionadas] = useState<string[]>(['datosGenerales']);
  const [incluirArchivos, setIncluirArchivos] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const toggleSeccion = (id: string) => {
    setSeccionesSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleExportar = async () => {
    if (seccionesSeleccionadas.length === 0) {
      setError('Selecciona al menos una sección para exportar.');
      return;
    }
    setExportando(true);
    setError('');
    setMensaje('');
    try {
      const blob = await expedientesApi.exportarCatalogo(seccionesSeleccionadas, incluirArchivos);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = incluirArchivos ? 'catalogo-sirer-pi.zip' : 'catalogo-sirer-pi.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMensaje('Exportación completada. El archivo se está descargando.');
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Error al generar el catálogo. Intenta de nuevo.');
    } finally {
      setExportando(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 700 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>Exportar Catálogo</h1>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
        Genera un archivo Excel (.xlsx) con los expedientes en estado <strong>Completo</strong>.
        Selecciona las secciones que deseas incluir.
      </p>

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

      <div className="card">
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Secciones a incluir en el Excel</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Archivos adjuntos</h3>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13 }}>
          <input
            type="checkbox"
            checked={incluirArchivos}
            onChange={(e) => setIncluirArchivos(e.target.checked)}
            style={{ width: 16, height: 16, cursor: 'pointer', accentColor: 'var(--color-primary)' }}
          />
          <div>
            <span>Descargar también los archivos multimedia comprimidos (ZIP)</span>
            <p style={{ fontSize: 11, color: 'var(--color-text-muted)', margin: '2px 0 0' }}>
              Si se marca esta opción, la descarga incluirá el Excel más un archivo .zip con todas las imágenes, audios y videos de los expedientes seleccionados.
            </p>
          </div>
        </label>
      </div>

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
              <span className="material-icons" style={{ fontSize: 16 }}>table_view</span>
              {incluirArchivos ? 'Exportar Excel + ZIP' : 'Exportar Excel'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
