export type TipoPropiedad = 'ejidal' | 'comunal' | 'privada' | 'federal' | 'otro';
export type TipoGeorreferencia = 'punto' | 'linea' | 'poligono';

export interface PuntoPoligonal {
  puntoReferencia: string;
  utm: string;
  margenError?: number;
  altura?: number;
}

export class Ubicacion {
  id: string;
  expedienteId: string;
  estado: string;
  municipio: string;
  localidad: string;
  tipoPropiedad: TipoPropiedad;
  pobladosProximos: string | null;
  tipoGeorreferencia: TipoGeorreferencia;
  latDecimal: number | null;
  lngDecimal: number | null;
  latGMS: string | null;
  lngGMS: string | null;
  altura: number | null;
  area: number | null;
  utm: string | null;
  puntoReferenciaGps: string | null;
  puntosPoligonal: PuntoPoligonal[];
  croquis: Buffer | null;
  fechaActualizacion: Date;
}
