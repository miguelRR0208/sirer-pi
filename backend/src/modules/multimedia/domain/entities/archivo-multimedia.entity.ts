export type TipoArchivo = 'foto' | 'audio' | 'video' | 'croquis' | 'ficha_pdf';

export class ArchivoMultimedia {
  id: string;
  expedienteId: string;
  tipo: TipoArchivo;
  nombre: string;
  mimeType: string;
  tamanoBytes: number;
  contenido: Buffer;
  subidoPor: string;
  fechaSubida: Date;
}
