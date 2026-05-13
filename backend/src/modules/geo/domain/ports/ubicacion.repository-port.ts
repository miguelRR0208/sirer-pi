import { Ubicacion } from '../entities/ubicacion.entity';

export interface UbicacionRepositoryPort {
  upsert(expedienteId: string, ubicacion: Ubicacion): Promise<Ubicacion>;
  findByExpedienteId(expedienteId: string): Promise<Ubicacion | null>;
}
