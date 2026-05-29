export type TipoArchivo = 'foto' | 'audio' | 'video' | 'croquis' | 'ficha_pdf';

export class ArchivoMultimedia {
  id: string;
  expedienteId: string;
  tipo: TipoArchivo;
  seccion?: string | null;
  nombre: string;
  mimeType: string;
  tamanoBytes: number;
  contenido: Buffer;
  subidoPor: string;
  fechaSubida: Date;
}
