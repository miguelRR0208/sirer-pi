import { useState, FormEvent, useEffect } from 'react';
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
  usoLugar: string;
  caracteristicas: string;
  elementosLugar: string;
  largoM: string;
  anchoM: string;
  altoM: string;
  perimetroM: string;
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: any[];
  initialDescripcion?: string | null;
}

const ELEMENTO_VACIO: Elemento = {
  tipo: '', forma: '', ancestroDeidad: '', usoLugar: '', caracteristicas: '', elementosLugar: '',
  largoM: '', anchoM: '', altoM: '', perimetroM: '',
};

function toFormElemento(raw: any): Elemento {
  return {
    tipo: raw.tipo ?? '',
    forma: raw.forma ?? '',
    ancestroDeidad: raw.ancestroDeidad ?? raw.ancestros_biblioteca ?? raw.ancestrosBiblioteca ?? '',
    usoLugar: raw.usoLugar ?? raw.descripcionUso ?? raw.descripcion_uso ?? '',
    caracteristicas: raw.caracteristicas ?? '',
    elementosLugar: raw.elementosLugar ?? raw.elementos_lugar ?? '',
    largoM: raw.largoM != null ? String(raw.largoM) : '',
    anchoM: raw.anchoM != null ? String(raw.anchoM) : '',
    altoM: raw.altoM != null ? String(raw.altoM) : '',
    perimetroM: raw.perimetroM != null ? String(raw.perimetroM) : '',
  };
}

const MAX_DESC = 10000;

export default function SeccionElementos({ expedienteId, onSiguiente, onAnterior, initialData, initialDescripcion }: Props) {
  const [elementos, setElementos] = useState<Elemento[]>(
    initialData && initialData.length > 0 ? initialData.map(toFormElemento) : [{ ...ELEMENTO_VACIO }],
  );
  const [descripcionLugar, setDescripcionLugar] = useState(initialDescripcion ?? '');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (initialDescripcion != null) setDescripcionLugar(initialDescripcion);
  }, [initialDescripcion]);

  const agregar = () => setElementos((e) => [...e, { ...ELEMENTO_VACIO }]);
  const eliminar = (i: number) => setElementos((e) => e.filter((_, idx) => idx !== i));

  const editar = (i: number, k: keyof Elemento, v: string) =>
    setElementos((elems) => elems.map((el, idx) => (idx === i ? { ...el, [k]: v } : el)));

  const buildPayload = () => {
    const elementosValidos = elementos.filter((el) => el.tipo && el.forma);
    return {
      descripcionLugar: descripcionLugar.trim() || undefined,
      elementos: elementosValidos.map((el) => ({
        tipo: el.tipo,
        forma: el.forma,
        ...(el.ancestroDeidad && { ancestroDeidad: el.ancestroDeidad }),
        ...(el.usoLugar && { usoLugar: el.usoLugar }),
        ...(el.caracteristicas && { caracteristicas: el.caracteristicas }),
        ...(el.elementosLugar && { elementosLugar: el.elementosLugar }),
        ...(el.largoM !== '' && !isNaN(Number(el.largoM)) && { largoM: Number(el.largoM) }),
        ...(el.anchoM !== '' && !isNaN(Number(el.anchoM)) && { anchoM: Number(el.anchoM) }),
        ...(el.altoM !== '' && !isNaN(Number(el.altoM)) && { altoM: Number(el.altoM) }),
        ...(el.perimetroM !== '' && !isNaN(Number(el.perimetroM)) && { perimetroM: Number(el.perimetroM) }),
      })),
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    await expedientesApi.editarElementos(expedienteId, buildPayload()).catch(() => null);
    setGuardando(false);
    onSiguiente();
  };

  const handleAnteriorConGuardado = async () => {
    await expedientesApi.editarElementos(expedienteId, buildPayload()).catch(() => null);
    onAnterior();
  };

  const inputNum = (i: number, k: keyof Elemento) => (
    <input
      className="input"
      type="number"
      step="any"
      min="0"
      style={{ width: 72, fontSize: 12, padding: '4px 6px' }}
      value={elementos[i][k]}
      onChange={(ev) => editar(i, k, ev.target.value)}
      placeholder="—"
    />
  );

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>4. Conformación del Espacio Sagrado. Naturales y/o Naturales Transformados</h2>

      <div className="card table-scroll" style={{ padding: 0 }}>
        <table className="table" style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th style={{ width: 32 }}>#</th>
              <th>Tipo<span className="required">*</span></th>
              <th>Forma<span className="required">*</span></th>
              <th>Ancestro / Deidad / Santo</th>
              <th>Uso del lugar</th>
              <th>Características</th>
              <th>Elementos del lugar</th>
              <th style={{ width: 76 }}>L (m)</th>
              <th style={{ width: 76 }}>AN (m)</th>
              <th style={{ width: 76 }}>AL (m)</th>
              <th style={{ width: 76 }}>P (m)</th>
              <th style={{ width: 36 }}></th>
            </tr>
          </thead>
          <tbody>
            {elementos.map((el, i) => (
              <tr key={i}>
                <td style={{ color: 'var(--color-text-muted)', fontSize: 12, textAlign: 'center' }}>{i + 1}</td>
                <td>
                  <select className="select" style={{ minWidth: 155, fontSize: 12, padding: '4px 8px' }} value={el.tipo} onChange={(ev) => editar(i, 'tipo', ev.target.value)}>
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
                {(['ancestroDeidad', 'usoLugar', 'caracteristicas', 'elementosLugar'] as (keyof Elemento)[]).map((k) => (
                  <td key={k}>
                    <input
                      className="input"
                      style={{ minWidth: 110, fontSize: 12, padding: '4px 8px' }}
                      value={el[k]}
                      onChange={(ev) => editar(i, k, ev.target.value)}
                    />
                  </td>
                ))}
                <td>{inputNum(i, 'largoM')}</td>
                <td>{inputNum(i, 'anchoM')}</td>
                <td>{inputNum(i, 'altoM')}</td>
                <td>{inputNum(i, 'perimetroM')}</td>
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

      <div className="field">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label>Descripción del lugar y sus elementos naturales</label>
          <span style={{ fontSize: 11, color: descripcionLugar.length > MAX_DESC - 500 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
            {descripcionLugar.length.toLocaleString()} / {MAX_DESC.toLocaleString()} caracteres
          </span>
        </div>
        <textarea
          className="textarea"
          style={{ minHeight: 120 }}
          placeholder="Describe el lugar y sus elementos naturales o naturales transformados..."
          value={descripcionLugar}
          maxLength={MAX_DESC}
          onChange={(e) => setDescripcionLugar(e.target.value)}
        />
      </div>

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
