import { AvalComunitario } from '../entities/aval-comunitario.entity';

export interface AvalRepositoryPort {
  upsert(expedienteId: string, aval: AvalComunitario): Promise<AvalComunitario>;
  findByExpedienteId(expedienteId: string): Promise<AvalComunitario | null>;
}
