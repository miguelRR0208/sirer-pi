export type Rol = 'Investigador' | 'Administrador' | 'AutoridadIndigena';
export type EstadoExpediente = 'Borrador' | 'En_Revision' | 'Completo' | 'Eliminado';
export type TipoEspacio = 'Sitio_Sagrado' | 'Ruta_Sagrada' | 'Lugar_Sagrado' | 'Zona_Ceremonial';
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
  nombreOriginario?: string;
  comunidad: string;
  municipio?: string;
  estado: EstadoExpediente;
  tipoEspacio: TipoEspacio;
  descripcion?: string;
  fechaLevantamiento?: string;
  investigadorId: string;
  fechaCreacion: string;
  fechaUltimaModificacion: string;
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
  resultados: T[];
  total: number;
}

export interface AuthTokens {
  accessToken: string;
  rol: string;
}
