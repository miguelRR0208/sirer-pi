import { ArchivoMultimedia } from '../entities/archivo-multimedia.entity';

export interface MultimediaRepositoryPort {
  save(expedienteId: string, archivo: Partial<ArchivoMultimedia>): Promise<ArchivoMultimedia>;
  delete(id: string): Promise<void>;
  /** Devuelve metadatos SIN el contenido binario (rápido, para listar). */
  findByExpedienteId(expedienteId: string): Promise<Omit<ArchivoMultimedia, 'contenido'>[]>;
  /** Devuelve un único archivo CON contenido binario (para servir). */
  findOneWithContent(id: string): Promise<ArchivoMultimedia | null>;
  saveFichaPDF(expedienteId: string, archivo: ArchivoMultimedia): Promise<ArchivoMultimedia>;
  findFichaByExpedienteId(expedienteId: string): Promise<ArchivoMultimedia | null>;
}
