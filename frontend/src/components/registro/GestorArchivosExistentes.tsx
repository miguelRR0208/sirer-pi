import { useState, useEffect } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface ArchivoMeta {
  id: string;
  nombre: string;
  mimeType: string;
  tipo: string;
  seccion: string | null;
  tamanoBytes: number;
}

interface Props {
  expedienteId: string;
  seccion: string | null;
  label: string;
}

function iconoPorMime(mime: string) {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('audio/')) return 'mic';
  if (mime.startsWith('video/')) return 'videocam';
  if (mime === 'application/pdf') return 'picture_as_pdf';
  return 'insert_drive_file';
}

export default function GestorArchivosExistentes({ expedienteId, seccion, label }: Props) {
  const [archivos, setArchivos] = useState<ArchivoMeta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState<string | null>(null);

  const cargar = () => {
    setCargando(true);
    expedientesApi.listarMultimedia(expedienteId)
      .then((all) => {
        const filtrados = all.filter((a) => {
          if (a.tipo === 'ficha_pdf') return false;
          if (seccion === null) return a.seccion === null;
          return a.seccion === seccion;
        });
        setArchivos(filtrados);
      })
      .catch(() => setArchivos([]))
      .finally(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, [expedienteId, seccion]);

  const handleEliminar = async (id: string) => {
    setEliminando(id);
    try {
      await expedientesApi.eliminarMultimedia(expedienteId, id);
      setArchivos((prev) => prev.filter((a) => a.id !== id));
    } finally {
      setEliminando(null);
    }
  };

  if (cargando || archivos.length === 0) return null;

  return (
    <div style={{ marginBottom: 8 }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.4 }}>
        {label} ya subidos ({archivos.length})
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {archivos.map((a) => (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F3F4F6', borderRadius: 6, padding: '6px 10px' }}>
            <span className="material-icons" style={{ fontSize: 16, color: '#6B7280' }}>
              {iconoPorMime(a.mimeType)}
            </span>
            <span style={{ fontSize: 12, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {a.nombre}
            </span>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)', flexShrink: 0 }}>
              {(a.tamanoBytes / 1024).toFixed(0)} KB
            </span>
            <button
              type="button"
              onClick={() => handleEliminar(a.id)}
              disabled={eliminando === a.id}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px', display: 'flex', alignItems: 'center', color: '#DC2626', flexShrink: 0 }}
              title="Eliminar archivo"
            >
              {eliminando === a.id
                ? <span className="spinner" style={{ width: 12, height: 12 }} />
                : <span className="material-icons" style={{ fontSize: 16 }}>delete</span>}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
