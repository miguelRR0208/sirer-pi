export type Rol = 'Investigador' | 'Administrador' | 'AutoridadIndigena';
export type EstadoExpediente = 'Borrador' | 'En_Revision' | 'Completo' | 'Eliminado';
export type TipoEspacio = 'Sitio sagrado' | 'Lugar sagrado' | 'Centro Ceremonial' | 'Tukipa' | 'Ruta Sagrada' | 'Patio familiar' | 'Casa de reunión' | 'Capilla' | 'Teyupani' | 'Otro';
export type VisibilidadSeccion = 'Publica' | 'Restringida';

export interface Usuario {
  id: string;
  username: string;
  nombreCompleto: string;
  email: string;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}

export interface Expediente {
  id: string;
  folio: string;
  nombreLugar: string;
  puebloOriginario: string;
  nucleoAgrario?: string;
  comunidad: string;
  numeroLevantamiento?: string;
  estado: EstadoExpediente;
  tipoEspacio: TipoEspacio | null;
  tipoEspacioPersonalizado?: string;
  alias?: string;
  comoSeLlega?: string;
  fechaLevantamiento?: string;
  investigadorId: string;
  fechaCreacion: string;
  fechaUltimaModificacion: string;
  fichaFisicaCargada: boolean;
  publicado: boolean;
}

export interface UbicacionGeografica {
  expedienteId: string;
  municipio: string;
  estadoGeografico: string;
  referenciasGeograficas?: string;
  latitud?: number;
  longitud?: number;
  altitud?: number;
}

export interface ArchivoMultimedia {
  id: string;
  expedienteId: string;
  tipoArchivo: 'Imagen' | 'Audio' | 'Video' | 'Documento';
  nombreOriginal: string;
  mimeType: string;
  tamanioBytes: number;
  creadoEn: string;
}

export interface ExpedienteEnRuta {
  id: string;
  folio: string;
  nombreLugar: string;
  comunidad: string;
  estado: EstadoExpediente;
  latDecimal: number | null;
  lngDecimal: number | null;
}

export interface Ruta {
  id: string;
  nombre: string;
  origen: string;
  destino: string;
  expedienteIds: string[];
  creadoPor: string;
  creadoEn: string;
  modificadoEn: string;
}

export interface RutaDetalle extends Ruta {
  expedientes: ExpedienteEnRuta[];
}

export interface PaginatedResponse<T> {
  resultados: T[];
  total: number;
}

export interface AuthTokens {
  accessToken: string;
  rol: string;
}
