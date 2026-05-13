import { DatosTecnicos } from '../entities/datos-tecnicos.entity';

export interface DatosTecnicosRepositoryPort {
  upsert(expedienteId: string, datos: DatosTecnicos): Promise<DatosTecnicos>;
  findByExpedienteId(expedienteId: string): Promise<DatosTecnicos | null>;
}
