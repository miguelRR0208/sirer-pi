export type Rol = 'Investigador' | 'Administrador' | 'Consultor';
export type EstadoExpediente = 'Borrador' | 'En_Revision' | 'Completo' | 'Eliminado';
export type TipoEspacioSagrado = 'Sitio_Sagrado' | 'Ruta_Sagrada' | 'Lugar_Sagrado' | 'Zona_Ceremonial';
export type VisibilidadSeccion = 'Publica' | 'Restringida';

export interface Usuario {
  id: string;
  nombreCompleto: string;
  correo: string;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}

export interface Expediente {
  id: string;
  folio: string;
  nombreLugar: string;
  nombreOriginario?: string;
  comunidad: string;
  municipio?: string;
  estado: EstadoExpediente;
  tipoEspacioSagrado: TipoEspacioSagrado;
  descripcion?: string;
  fechaLevantamiento?: string;
  creadoPor: string;
  creadoEn: string;
  actualizadoEn: string;
  fichaFisicaCargada: boolean;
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

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  pagina: number;
  porPagina: number;
}

export interface AuthTokens {
  accessToken: string;
}
