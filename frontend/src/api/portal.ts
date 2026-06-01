import client from './client';

export interface RegistroPublico {
  id: string;
  folio: string;
  nombreLugar: string;
  comunidad: string;
  puebloOriginario: string;
  tipoEspacio: string | null;
  estado: string;
  fechaCreacion: string;
}

export interface RespuestaPublica {
  registros: RegistroPublico[];
  total: number;
  pagina: number;
  limite: number;
}

export interface Informante {
  nombre: string;
  procedencia?: string;
  cargoRol?: string;
}

export interface Ritual {
  tipo: string;
  tipoPersonalizado?: string;
  nombre: string;
  temporalidad?: string;
  descripcion?: string;
}

export interface ElementoPublico {
  id?: string;
  tipo: string;
  forma: string;
  ancestroDeidad?: string | null;
  usoLugar?: string | null;
  caracteristicas?: string | null;
  elementosLugar?: string | null;
}

export interface MultimediaPublico {
  id: string;
  nombre: string;
  mimeType: string;
  tipo: string;
  seccion?: string | null;
}

export interface DetallePublicoCompleto extends RegistroPublico {
  alias?: string | null;
  nucleoAgrario?: string | null;
  tipoEspacioPersonalizado?: string | null;
  fechaLevantamiento?: string | null;
  comoSeLlega?: string | null;
  historiaOral?: {
    historiaRelatos?: string | null;
    informantes: Informante[];
    rituales: Ritual[];
  } | null;
  elementos: ElementoPublico[];
  conservacion?: {
    danosHumanos?: string | null;
    danosNaturales?: string | null;
    riesgosHumanos?: string | null;
    riesgosNaturales?: string | null;
  } | null;
  datosTecnicos?: {
    fechaLevantamiento?: string | null;
    horaInicio?: string | null;
    horaFin?: string | null;
    numeroFotografias?: number | null;
    numeroGrabaciones?: number | null;
    duracionTotalGrabaciones?: string | null;
    integrantesEquipo: string[];
    comentariosFinales?: string | null;
  } | null;
  multimedia: MultimediaPublico[];
}

export const portalApi = {
  buscar: (busqueda?: string, comunidad?: string, pagina = 1) =>
    client.get<RespuestaPublica>('/catalogo', {
      params: { busqueda: busqueda || undefined, comunidad: comunidad || undefined, pagina },
    }).then((r) => r.data),

  obtenerDetalle: (id: string) =>
    client.get<DetallePublicoCompleto>(`/catalogo/${id}`).then((r) => r.data),
};
