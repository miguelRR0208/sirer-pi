import { useState, useRef, useEffect } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface Props {
  expedienteId: string;
  onFinalizar: () => void;
  onAnterior: () => void;
}

export default function SeccionFichaPDF({ expedienteId, onFinalizar, onAnterior }: Props) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [fichaExistente, setFichaExistente] = useState<{ id: string; nombre: string } | null>(null);
  const [eliminandoFicha, setEliminandoFicha] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    expedientesApi.listarMultimedia(expedienteId)
      .then((all) => {
        const ficha = all.find((a) => a.tipo === 'ficha_pdf');
        setFichaExistente(ficha ? { id: ficha.id, nombre: ficha.nombre } : null);
      })
      .catch(() => null);
  }, [expedienteId]);

  const handleSeleccionar = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setArchivo(e.target.files[0]);
  };

  const handleEliminarFicha = async () => {
    if (!fichaExistente) return;
    setEliminandoFicha(true);
    await expedientesApi.eliminarFichaPDF(expedienteId).catch(() => null);
    setFichaExistente(null);
    setEliminandoFicha(false);
  };

  const handleFinalizar = async () => {
    setSubiendo(true);
    if (archivo) {
      await expedientesApi.cargarFichaPDF(expedienteId, archivo).catch(() => null);
    } else if (fichaExistente) {
      await expedientesApi.completar(expedienteId).catch(() => null);
    }
    setSubiendo(false);
    onFinalizar();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 9 — Ficha Técnica Física</h2>

      <div className="alert alert-error" style={{ background: '#FEF2F2', color: '#7F1D1D', border: '1px solid #FCA5A5' }}>
        <span className="material-icons" style={{ fontSize: 16, color: '#DC2626' }}>lock</span>
        <div>
          <strong style={{ display: 'block', marginBottom: 4 }}>Condición bloqueante</strong>
          El expediente no puede alcanzar el estado Completo hasta adjuntar la ficha técnica firmada.
          El estado permanecerá en <em>Borrador</em> mientras este archivo esté ausente. Si se elimina la ficha, el expediente regresará automáticamente a estado Borrador.
        </div>
      </div>

      <div className="alert alert-info" style={{ fontSize: 12 }}>
        <span className="material-icons" style={{ fontSize: 15 }}>info</span>
        <span>
          <strong>Nota:</strong> El sistema únicamente verifica que se haya subido un archivo en esta sección.
          No valida automáticamente que las firmas o sellos estén presentes — esa verificación la realiza el investigador o autoridad que sube la ficha al revisar el expediente.
        </span>
      </div>

      {fichaExistente && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#F0FDF4', border: '1px solid #A7F3D0', borderRadius: 8, padding: '12px 16px' }}>
          <span className="material-icons" style={{ color: '#059669', fontSize: 22 }}>check_circle</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>Ficha actual: {fichaExistente.nombre}</p>
            <p style={{ fontSize: 11, color: '#6B7280', margin: 0 }}>Sube un nuevo archivo para reemplazarla, o elimínala primero</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ fontSize: 12, color: '#DC2626', borderColor: '#FECACA' }}
            onClick={handleEliminarFicha}
            disabled={eliminandoFicha}
          >
            {eliminandoFicha
              ? <span className="spinner" style={{ width: 12, height: 12 }} />
              : <span className="material-icons" style={{ fontSize: 14 }}>delete</span>}
            Eliminar
          </button>
        </div>
      )}

      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
          {fichaExistente ? 'Subir nueva ficha técnica' : 'Subir ficha técnica firmada'}
        </h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 16 }}>
          Formatos aceptados: PDF, JPG, PNG. El archivo debe ser legible y contener las firmas originales.
        </p>
        <div
          style={{
            border: '2px dashed var(--color-border)', borderRadius: 8, padding: 40,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            cursor: 'pointer', background: '#FAFAFA',
          }}
          onClick={() => inputRef.current?.click()}
        >
          <span className="material-icons" style={{ fontSize: 36, color: 'var(--color-text-muted)' }}>file_upload</span>
          {archivo
            ? <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-primary)' }}>{archivo.name}</span>
            : <>
              <span style={{ fontSize: 13, fontWeight: 500 }}>Arrastra la ficha aquí o haz clic para seleccionar</span>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>PDF, JPG, PNG — máx. 50 MB</span>
            </>
          }
          <input ref={inputRef} type="file" accept=".pdf,image/jpeg,image/png" hidden onChange={handleSeleccionar} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
          Paso final: al subir la ficha y tener todos los datos, el expediente cambiará a estado Completo.
        </span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
          <button type="button" className="btn btn-primary" onClick={handleFinalizar} disabled={subiendo}>
            {subiendo && <span className="spinner" style={{ width: 14, height: 14 }} />}
            <span className="material-icons" style={{ fontSize: 16 }}>check</span>
            Finalizar Registro
          </button>
        </div>
      </div>
    </div>
  );
}
