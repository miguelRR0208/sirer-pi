import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';
import GestorArchivosExistentes from './GestorArchivosExistentes';

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
}

export default function SeccionCroquis({ expedienteId, onSiguiente, onAnterior }: Props) {
  const [croquisFile, setCroquisFile] = useState<File | null>(null);
  const [croquisPreview, setCroquisPreview] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const handleCroquis = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCroquisFile(file);
    setCroquisPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    try {
      if (croquisFile) {
        await expedientesApi.cargarMultimedia(expedienteId, [croquisFile], 'croquis');
      }
      onSiguiente();
    } catch {
      setError('Error al guardar el croquis');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>5. Cartografía del Informante</h2>
      <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
        Croquis / representación de informante y/o portador cultural
      </p>
      {error && <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{error}</p>}

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Croquis del lugar</h3>
        <GestorArchivosExistentes expedienteId={expedienteId} seccion="croquis" label="Croquis existente" />
        <input type="file" accept="image/*" onChange={handleCroquis} style={{ fontSize: 13, marginTop: 8 }} />
        {croquisPreview && (
          <img
            src={croquisPreview}
            alt="Croquis"
            style={{ marginTop: 10, maxWidth: '100%', maxHeight: 320, borderRadius: 6, objectFit: 'contain', border: '1px solid #E5E7EB' }}
          />
        )}
      </div>

      <div className="field">
        <label>Observaciones</label>
        <textarea
          className="textarea"
          placeholder="Observaciones sobre el croquis o representación cartográfica"
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          style={{ minHeight: 80 }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Conservación
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
