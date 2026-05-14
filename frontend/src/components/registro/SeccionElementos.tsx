import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

interface Elemento {
  tipo: string;
  forma: string;
  ancestrosBiblioteca: string;
  descripcionUso: string;
  caracteristicas: string;
  medidasLongAlt: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: Elemento[];
}

const ELEMENTO_VACIO: Elemento = { tipo: '', forma: '', ancestrosBiblioteca: '', descripcionUso: '', caracteristicas: '', medidasLongAlt: '' };

function toFormElemento(raw: any): Elemento {
  return {
    tipo: raw.tipo ?? '',
    forma: raw.forma ?? '',
    ancestrosBiblioteca: raw.ancestrosBiblioteca ?? raw.ancestros_biblioteca ?? '',
    descripcionUso: raw.descripcionUso ?? raw.descripcion_uso ?? '',
    caracteristicas: raw.caracteristicas ?? '',
    medidasLongAlt: raw.medidasLongAlt ?? raw.medidas_long_alt ?? '',
  };
}

export default function SeccionElementos({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [elementos, setElementos] = useState<Elemento[]>(
    initialData && initialData.length > 0
      ? initialData.map(toFormElemento)
      : [{ ...ELEMENTO_VACIO }],
  );
  const [guardando, setGuardando] = useState(false);

  const agregar = () => setElementos((e) => [...e, { ...ELEMENTO_VACIO }]);

  const editar = (i: number, k: keyof Elemento, v: string) =>
    setElementos((elems) => elems.map((el, idx) => idx === i ? { ...el, [k]: v } : el));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await expedientesApi.editarElementos(expedienteId, { elementos }).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>Sección 4 — Elementos Naturales del Lugar</h2>

      <div className="card" style={{ padding: 0, overflow: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Tipo</th>
              <th>Forma</th>
              <th>Ancestros / Biblioteca</th>
              <th>Descripción / Uso</th>
              <th>Características</th>
              <th>Medidas Long/Alt/P</th>
            </tr>
          </thead>
          <tbody>
            {elementos.map((el, i) => (
              <tr key={i}>
                <td style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{i + 1}</td>
                {(['tipo', 'forma', 'ancestrosBiblioteca', 'descripcionUso', 'caracteristicas', 'medidasLongAlt'] as (keyof Elemento)[]).map((k) => (
                  <td key={k}>
                    <input
                      className="input"
                      style={{ minWidth: 100, fontSize: 12, padding: '4px 8px' }}
                      value={el[k]}
                      onChange={(ev) => editar(i, k, ev.target.value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" className="btn btn-ghost" onClick={agregar} style={{ alignSelf: 'flex-start' }}>
        <span className="material-icons" style={{ fontSize: 14 }}>add</span>
        Agregar elemento natural
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Los datos se guardan como borrador automáticamente</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={onAnterior}>Anterior</button>
          <button type="button" className="btn btn-ghost">Guardar borrador</button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
            Siguiente Conservación
            <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>
      </div>
    </form>
  );
}
