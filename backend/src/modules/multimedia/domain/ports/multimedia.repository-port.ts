import { ArchivoMultimedia } from '../entities/archivo-multimedia.entity';

export interface MultimediaRepositoryPort {
  save(expedienteId: string, archivo: Partial<ArchivoMultimedia>): Promise<ArchivoMultimedia>;
  delete(id: string): Promise<void>;
  findByExpedienteId(expedienteId: string): Promise<ArchivoMultimedia[]>;
  saveFichaPDF(expedienteId: string, archivo: ArchivoMultimedia): Promise<ArchivoMultimedia>;
  findFichaByExpedienteId(expedienteId: string): Promise<ArchivoMultimedia | null>;
}
