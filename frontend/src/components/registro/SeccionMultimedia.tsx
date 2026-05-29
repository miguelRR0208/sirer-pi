import { useState, useRef } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
}

const TIPOS_ACEPTADOS = 'image/jpeg,image/png,audio/mpeg,audio/wav,video/mp4';

export default function SeccionMultimedia({ expedienteId, onSiguiente, onAnterior }: Props) {
  const [archivos, setArchivos] = useState<File[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSeleccionar = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setArchivos((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const handleSubir = async () => {
    if (archivos.length === 0) { onSiguiente(); return; }
    setSubiendo(true);
    await expedientesApi.cargarMultimedia(expedienteId, archivos).catch(() => null);
    setSubiendo(false);
    onSiguiente();
  };

  const icono = (f: File) => {
    if (f.type.startsWith('image/')) return 'image';
    if (f.type.startsWith('audio/')) return 'music_note';
    if (f.type.startsWith('video/')) return 'videocam';
    return 'attach_file';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 7 — Archivos Multimedia</h2>

      <div className="alert alert-warning">
        <span className="material-icons" style={{ fontSize: 16 }}>info</span>
        Formatos aceptados: JPG, PNG, MP3, WAV, MP4 — Tamaño máximo por archivo: 500 MB
      </div>

      <GestorArchivosExistentes expedienteId={expedienteId} seccion={null} label="Archivos multimedia" />

      <div
        style={{
          border: '2px dashed var(--color-border)', borderRadius: 8, padding: 32,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          cursor: 'pointer', background: '#FAFAFA',
        }}
        onClick={() => inputRef.current?.click()}
      >
        <span className="material-icons" style={{ fontSize: 32, color: 'var(--color-text-muted)' }}>cloud_upload</span>
        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)' }}>Arrastra tus archivos aquí o haz clic para seleccionar</span>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>JPG · PNG · MP3 · WAV · MP4 (máx. 500 MB c/u)</span>
        <input ref={inputRef} type="file" accept={TIPOS_ACEPTADOS} multiple hidden onChange={handleSeleccionar} />
      </div>

      {archivos.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {archivos.map((f, i) => (
            <div key={i} style={{
              width: 120, height: 90, borderRadius: 8,
              background: '#F3F4F6', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 4, padding: 8,
              border: '1px solid var(--color-border)',
            }}>
              <span className="material-icons" style={{ fontSize: 24, color: 'var(--color-text-secondary)' }}>{icono(f)}</span>
              <span style={{ fontSize: 10, color: 'var(--color-text-muted)', textAlign: 'center', wordBreak: 'break-all' }}>{f.name.slice(0, 20)}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Los datos se guardan como borrador automáticamente</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
          <button type="button" className="btn btn-ghost">Guardar borrador</button>
          <button type="button" className="btn btn-primary" onClick={handleSubir} disabled={subiendo}>
            {subiendo && <span className="spinner" style={{ width: 14, height: 14 }} />}
            Siguiente: Ficha PDF
            <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
