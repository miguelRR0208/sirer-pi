import { useState, FormEvent } from 'react';
import { expedientesApi } from '../../api/expedientes';

const TIPOS_ELEMENTO = ['Natural', 'Natural transformado'] as const;

const FORMAS_ELEMENTO = [
  'Nacimiento de agua', 'Ojo de agua', 'Manantial', 'Río', 'Arroyo', 'Estanque',
  'Planta', 'Árbol',
  'Camino', 'Vereda', 'Sendero', 'Lugar de limpia',
  'Cuerpo rocoso', 'Piedra', 'Peñasco', 'Barranco', 'Cueva', 'Monolito', 'Pozo',
  'Otro',
] as const;

interface Elemento {
  tipo: string;
  forma: string;
  ancestroDeidad: string;
  descripcionUso: string;
  caracteristicas: string;
  elementosLugar: string;
  medidasLongAlt: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: Elemento[];
}

const ELEMENTO_VACIO: Elemento = {
  tipo: '', forma: '', ancestroDeidad: '', descripcionUso: '', caracteristicas: '', elementosLugar: '', medidasLongAlt: '',
};

function toFormElemento(raw: any): Elemento {
  return {
    tipo: raw.tipo ?? '',
    forma: raw.forma ?? '',
    ancestroDeidad: raw.ancestroDeidad ?? raw.ancestros_biblioteca ?? raw.ancestrosBiblioteca ?? '',
    descripcionUso: raw.descripcionUso ?? raw.descripcion_uso ?? '',
    caracteristicas: raw.caracteristicas ?? '',
    elementosLugar: raw.elementosLugar ?? raw.elementos_lugar ?? '',
    medidasLongAlt: raw.medidasLongAlt ?? raw.medidas_long_alt ?? '',
  };
}

export default function SeccionElementos({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [descripcionGeneral, setDescripcionGeneral] = useState('');
  const [elementos, setElementos] = useState<Elemento[]>(
    initialData && initialData.length > 0 ? initialData.map(toFormElemento) : [{ ...ELEMENTO_VACIO }],
  );
  const [guardando, setGuardando] = useState(false);

  const agregar = () => setElementos((e) => [...e, { ...ELEMENTO_VACIO }]);
  const eliminar = (i: number) => setElementos((e) => e.filter((_, idx) => idx !== i));

  const editar = (i: number, k: keyof Elemento, v: string) =>
    setElementos((elems) => elems.map((el, idx) => (idx === i ? { ...el, [k]: v } : el)));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    const elementosValidos = elementos.filter((el) => el.tipo && el.forma);
    const payload = {
      elementos: elementosValidos.map((el) => ({
        tipo: el.tipo,
        forma: el.forma,
        ...(el.ancestroDeidad && { ancestroDeidad: el.ancestroDeidad }),
        ...(el.descripcionUso && { descripcionUso: el.descripcionUso }),
        ...(el.caracteristicas && { caracteristicas: el.caracteristicas }),
        ...(el.elementosLugar && { elementosLugar: el.elementosLugar }),
        ...(el.medidasLongAlt && { medidasLongAlt: el.medidasLongAlt }),
      })),
    };
    await expedientesApi.editarElementos(expedienteId, payload).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  const buildPayload = () => {
    const elementosValidos = elementos.filter((el) => el.tipo && el.forma);
    return {
      elementos: elementosValidos.map((el) => ({
        tipo: el.tipo,
        forma: el.forma,
        ...(el.ancestroDeidad && { ancestroDeidad: el.ancestroDeidad }),
        ...(el.descripcionUso && { descripcionUso: el.descripcionUso }),
        ...(el.caracteristicas && { caracteristicas: el.caracteristicas }),
        ...(el.elementosLugar && { elementosLugar: el.elementosLugar }),
        ...(el.medidasLongAlt && { medidasLongAlt: el.medidasLongAlt }),
      })),
    };
  };

  const handleAnteriorConGuardado = async () => {
    await expedientesApi.editarElementos(expedienteId, buildPayload()).catch(() => null);
    onAnterior();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>4. Conformación del Espacio Sagrado. Naturales y/o Naturales Transformados</h2>

      <div className="field">
        <label>Descripción general del lugar</label>
        <textarea
          className="textarea"
          placeholder="Describe el lugar mencionando los elementos naturales y/o naturales transformados que conforman el espacio sagrado."
          value={descripcionGeneral}
          onChange={(e) => setDescripcionGeneral(e.target.value)}
          style={{ minHeight: 80 }}
        />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>*Tipo Natural / Natural transformado</th>
              <th>*Forma Natural / Natural transformado</th>
              <th>Ancestro / Deidad / Santo</th>
              <th>Uso del lugar</th>
              <th>Características del lugar</th>
              <th>Elementos del lugar Natural / Natural transformado</th>
              <th>Medidas (L/AN/AL/P)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {elementos.map((el, i) => (
              <tr key={i}>
                <td style={{ color: 'var(--color-text-muted)', fontSize: 12, textAlign: 'center' }}>{i + 1}</td>
                <td>
                  <select className="select" style={{ minWidth: 160, fontSize: 12, padding: '4px 8px' }} value={el.tipo} onChange={(ev) => editar(i, 'tipo', ev.target.value)}>
                    <option value="">Tipo</option>
                    {TIPOS_ELEMENTO.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </td>
                <td>
                  <select className="select" style={{ minWidth: 140, fontSize: 12, padding: '4px 8px' }} value={el.forma} onChange={(ev) => editar(i, 'forma', ev.target.value)}>
                    <option value="">Forma</option>
                    {FORMAS_ELEMENTO.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </td>
                {(['ancestroDeidad', 'descripcionUso', 'caracteristicas', 'elementosLugar', 'medidasLongAlt'] as (keyof Elemento)[]).map((k) => (
                  <td key={k}>
                    <input
                      className="input"
                      style={{ minWidth: 110, fontSize: 12, padding: '4px 8px' }}
                      value={el[k]}
                      onChange={(ev) => editar(i, k, ev.target.value)}
                    />
                  </td>
                ))}
                <td>
                  {elementos.length > 1 && (
                    <button type="button" className="btn btn-ghost" style={{ padding: '4px 8px' }} onClick={() => eliminar(i)}>
                      <span className="material-icons" style={{ fontSize: 14 }}>delete</span>
                    </button>
                  )}
                </td>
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
          <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
          <button type="submit" className="btn btn-primary" disabled={guardando}>
            {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
            Siguiente: Cartografía
            <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
          </button>
        </div>
      </div>
    </form>
  );
}
