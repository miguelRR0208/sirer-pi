import { useState, FormEvent, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import GestorArchivosExistentes from './GestorArchivosExistentes';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { expedientesApi } from '../../api/expedientes';
import { ESTADOS, getMunicipios } from '../../data/mexico-geo';
// Fix leaflet default marker icon in Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const TIPOS_PROPIEDAD = ['ejidal', 'comunal', 'privada', 'federal', 'otro'] as const;
const TIPOS_GEO = ['punto', 'linea', 'poligono'] as const;

interface InitialUbicacion {
  estado?: string | null;
  municipio?: string | null;
  localidad?: string | null;
  tipoPropiedad?: string | null;
  pobladosProximos?: string | null;
  tipoGeorreferencia?: string | null;
  puntoReferenciaGps?: string | null;
  latDecimal?: number | null;
  lngDecimal?: number | null;
  latGMS?: string | null;
  lngGMS?: string | null;
  altura?: number | null;
  area?: number | null;
  utm?: string | null;
  puntosPoligonal?: PuntoPoligonal[];
}

interface Props {
  expedienteId: string;
  onSiguiente: () => void;
  onAnterior: () => void;
  initialData?: InitialUbicacion;
}


interface PuntoPoligonal {
  puntoReferencia: string;
  utm: string;
  margenError?: number;
  altura?: number;
}

function MarkerClick({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function SeccionUbicacion({ expedienteId, onSiguiente, onAnterior, initialData }: Props) {
  const [form, setForm] = useState({
    estado: initialData?.estado ?? '',
    municipio: initialData?.municipio ?? '',
    localidad: initialData?.localidad ?? '',
    tipoPropiedad: (initialData?.tipoPropiedad ?? '') as typeof TIPOS_PROPIEDAD[number] | '',
    pobladosProximos: initialData?.pobladosProximos ?? '',
    tipoGeorreferencia: (initialData?.tipoGeorreferencia ?? 'punto') as typeof TIPOS_GEO[number],
    puntoReferenciaGps: initialData?.puntoReferenciaGps ?? '',
    latDecimal: initialData?.latDecimal != null ? String(initialData.latDecimal) : '',
    lngDecimal: initialData?.lngDecimal != null ? String(initialData.lngDecimal) : '',
    latGMS: initialData?.latGMS ?? '',
    lngGMS: initialData?.lngGMS ?? '',
    altura: initialData?.altura != null ? String(initialData.altura) : '',
    area: initialData?.area != null ? String(initialData.area) : '',
    utm: initialData?.utm ?? '',
  });

  const [municipios, setMunicipios] = useState<string[]>([]);
  const initMarker: [number, number] | null =
    initialData?.latDecimal != null && initialData?.lngDecimal != null
      ? [Number(initialData.latDecimal), Number(initialData.lngDecimal)]
      : null;
  const [marker, setMarker] = useState<[number, number] | null>(initMarker);
  const [puntosPoligonal, setPuntosPoligonal] = useState<PuntoPoligonal[]>(initialData?.puntosPoligonal ?? []);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [croquisFile, setCroquisFile] = useState<File | null>(null);
  const [croquisPreview, setCroquisPreview] = useState('');
  const inputCroquisRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMunicipios(getMunicipios(form.estado));
  }, [form.estado]);

  useEffect(() => {
    const lat = parseFloat(form.latDecimal);
    const lng = parseFloat(form.lngDecimal);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setMarker([lat, lng]);
    }
  }, [form.latDecimal, form.lngDecimal]);

  const handleEstadoChange = (val: string) => {
    setForm((f) => ({ ...f, estado: val, municipio: '' }));
  };

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleMapClick = (lat: number, lng: number) => {
    setMarker([lat, lng]);
    setForm((f) => ({
      ...f,
      latDecimal: lat.toFixed(6),
      lngDecimal: lng.toFixed(6),
    }));
  };

  const addPuntoPoligonal = () =>
    setPuntosPoligonal((pts) => [...pts, { puntoReferencia: '', utm: '' }]);

  const updatePunto = (i: number, field: keyof PuntoPoligonal, value: string | number) =>
    setPuntosPoligonal((pts) => pts.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));

  const removePunto = (i: number) =>
    setPuntosPoligonal((pts) => pts.filter((_, idx) => idx !== i));

  const buildPayload = () => ({
    estado: form.estado,
    municipio: form.municipio,
    localidad: form.localidad,
    tipoPropiedad: form.tipoPropiedad || undefined,
    pobladosProximos: form.pobladosProximos || undefined,
    tipoGeorreferencia: form.tipoGeorreferencia,
    puntoReferenciaGps: form.puntoReferenciaGps || undefined,
    latDecimal: form.latDecimal ? Number(form.latDecimal) : undefined,
    lngDecimal: form.lngDecimal ? Number(form.lngDecimal) : undefined,
    latGMS: form.latGMS || undefined,
    lngGMS: form.lngGMS || undefined,
    altura: form.altura ? Number(form.altura) : undefined,
    area: form.area ? Number(form.area) : undefined,
    utm: form.utm || undefined,
    puntosPoligonal: puntosPoligonal.length ? puntosPoligonal : undefined,
  });

  const handleCroquisChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      await expedientesApi.editarUbicacion(expedienteId, buildPayload());
      if (croquisFile) {
        await expedientesApi.cargarMultimedia(expedienteId, [croquisFile], 'croquis_referencial').catch(() => null);
      }
      onSiguiente();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Error al guardar ubicación');
    } finally {
      setGuardando(false);
    }
  };

  const handleAnteriorConGuardado = async () => {
    await expedientesApi.editarUbicacion(expedienteId, buildPayload()).catch(() => null);
    if (croquisFile) {
      await expedientesApi.cargarMultimedia(expedienteId, [croquisFile], 'croquis_referencial').catch(() => null);
    }
    onAnterior();
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600 }}>2. Datos Geográficos y de Ubicación</h2>
      {error && <p style={{ color: 'var(--color-danger)', fontSize: 13, padding: '8px 12px', background: '#FEF2F2', borderRadius: 6 }}>{error}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="field">
          <label>Estado<span className="required">*</span></label>
          <select className="select" value={form.estado} onChange={(e) => handleEstadoChange(e.target.value)} required>
            <option value="">Seleccionar Estado</option>
            {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="field">
          <label>Municipio<span className="required">*</span></label>
          <select className="select" value={form.municipio} onChange={(e) => set('municipio', e.target.value)} required disabled={!form.estado}>
            <option value="">Seleccionar Municipio</option>
            {municipios.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="field">
          <label>Localidad<span className="required">*</span></label>
          <input className="input" placeholder="Localidad o comunidad" value={form.localidad} onChange={(e) => set('localidad', e.target.value)} required />
        </div>

        <div className="field">
          <label>Tipo de Propiedad<span className="required">*</span></label>
          <select className="select" value={form.tipoPropiedad} onChange={(e) => set('tipoPropiedad', e.target.value)} required>
            <option value="">Seleccionar tipo</option>
            {TIPOS_PROPIEDAD.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>

        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>Poblados Próximos</label>
          <input className="input" placeholder="Poblados o comunidades cercanas" value={form.pobladosProximos} onChange={(e) => set('pobladosProximos', e.target.value)} />
        </div>

        <div className="field">
          <label>Tipo de Georreferencia (Punto, Línea, Polígono)<span className="required">*</span></label>
          <select className="select" value={form.tipoGeorreferencia} onChange={(e) => set('tipoGeorreferencia', e.target.value as typeof TIPOS_GEO[number])}>
            <option value="punto">Punto</option>
            <option value="linea">Línea</option>
            <option value="poligono">Polígono</option>
          </select>
        </div>

        <div className="field">
          <label>Punto de referencia en GPS</label>
          <input className="input" placeholder="Descripción del punto de referencia GPS" value={form.puntoReferenciaGps} onChange={(e) => set('puntoReferenciaGps', e.target.value)} />
        </div>

        <div className="field">
          <label>UTM</label>
          <input className="input" placeholder="UTM — Ej. 14Q 234567 2345678" value={form.utm} onChange={(e) => set('utm', e.target.value)} />
        </div>
      </div>

      {/* Mapa interactivo Leaflet */}
      <div className="field">
        <label>Mapa interactivo — Clic para capturar coordenadas</label>
        <div style={{ height: 320, borderRadius: 8, overflow: 'hidden', border: '1px solid #D1D5DB' }}>
          <MapContainer
            center={[22.5, -102.5]}
            zoom={5}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <MarkerClick onMapClick={handleMapClick} />
            {marker && <Marker position={marker} />}
          </MapContainer>
        </div>
        {marker && (
          <span style={{ fontSize: 12, color: '#6B7280', marginTop: 4, display: 'block' }}>
            Punto capturado: {marker[0].toFixed(6)}, {marker[1].toFixed(6)}
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        <div className="field">
          <label>Latitud Decimal</label>
          <input className="input" type="number" step="any" placeholder="Latitud" value={form.latDecimal} onChange={(e) => set('latDecimal', e.target.value)} />
        </div>
        <div className="field">
          <label>Longitud Decimal</label>
          <input className="input" type="number" step="any" placeholder="Longitud" value={form.lngDecimal} onChange={(e) => set('lngDecimal', e.target.value)} />
        </div>
        <div className="field">
          <label>Altitud (msnm)</label>
          <input className="input" type="number" step="any" placeholder="Altitud" value={form.altura} onChange={(e) => set('altura', e.target.value)} />
        </div>
        <div className="field">
          <label>Latitud GMS</label>
          <input className="input" placeholder="Ej. 22°30'15N" value={form.latGMS} onChange={(e) => set('latGMS', e.target.value)} />
        </div>
        <div className="field">
          <label>Longitud GMS</label>
          <input className="input" placeholder="Ej. 102°15'30O" value={form.lngGMS} onChange={(e) => set('lngGMS', e.target.value)} />
        </div>
        <div className="field">
          <label>Área (m²)</label>
          <input className="input" type="number" step="any" placeholder="Área en metros cuadrados" value={form.area} onChange={(e) => set('area', e.target.value)} />
        </div>
      </div>

      {/* Tabla de puntos poligonales (para polígono o línea) */}
      {(form.tipoGeorreferencia === 'poligono' || form.tipoGeorreferencia === 'linea') && (
        <div className="field">
          <label style={{ marginBottom: 8, display: 'block' }}>Puntos del {form.tipoGeorreferencia === 'poligono' ? 'Polígono' : 'Recorrido'}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto auto', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)' }}>Punto de referencia</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)' }}>UTM</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', width: 90 }}>Margen de error</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', width: 90 }}>Altura</span>
            <span style={{ width: 38 }} />
          </div>
          {puntosPoligonal.map((pt, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto auto auto', gap: 8, marginBottom: 8, alignItems: 'center' }}>
              <input className="input" placeholder="Punto de referencia" value={pt.puntoReferencia} onChange={(e) => updatePunto(i, 'puntoReferencia', e.target.value)} />
              <input className="input" placeholder="UTM" value={pt.utm} onChange={(e) => updatePunto(i, 'utm', e.target.value)} />
              <input className="input" type="number" placeholder="Error (m)" style={{ width: 90 }} value={pt.margenError ?? ''} onChange={(e) => updatePunto(i, 'margenError', Number(e.target.value))} />
              <input className="input" type="number" placeholder="Altura" style={{ width: 90 }} value={pt.altura ?? ''} onChange={(e) => updatePunto(i, 'altura', Number(e.target.value))} />
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px' }} onClick={() => removePunto(i)}>
                <span className="material-icons" style={{ fontSize: 16 }}>delete</span>
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-secondary" onClick={addPuntoPoligonal} style={{ marginTop: 4 }}>
            <span className="material-icons" style={{ fontSize: 16 }}>add</span>
            Agregar punto
          </button>
        </div>
      )}

      {/* Croquis referencial */}
      <div className="card">
        <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Croquis Referencial</h3>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 10 }}>
          Imagen de referencia del lugar (JPG o PNG, máx. 10 MB).
        </p>
        <GestorArchivosExistentes expedienteId={expedienteId} seccion="croquis_referencial" label="Croquis ya subido" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
          <input
            ref={inputCroquisRef}
            type="file"
            accept="image/jpeg,image/png"
            hidden
            onChange={handleCroquisChange}
          />
          <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => inputCroquisRef.current?.click()}>
            <span className="material-icons" style={{ fontSize: 14 }}>add_photo_alternate</span>
            {croquisFile ? 'Cambiar imagen' : 'Subir croquis referencial'}
          </button>
          {croquisFile && (
            <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{croquisFile.name}</span>
          )}
        </div>
        {croquisPreview && (
          <img
            src={croquisPreview}
            alt="Croquis referencial"
            style={{ marginTop: 10, maxWidth: '100%', maxHeight: 280, borderRadius: 6, objectFit: 'contain', border: '1px solid #E5E7EB' }}
          />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <button type="button" className="btn btn-secondary" onClick={handleAnteriorConGuardado}>Anterior</button>
        <button type="submit" className="btn btn-primary" disabled={guardando}>
          {guardando && <span className="spinner" style={{ width: 14, height: 14 }} />}
          Siguiente: Historia
          <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
        </button>
      </div>
    </form>
  );
}
