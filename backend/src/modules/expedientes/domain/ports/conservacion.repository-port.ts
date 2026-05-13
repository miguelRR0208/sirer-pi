import { ConservacionRiesgos } from '../entities/conservacion-riesgos.entity';

export interface ConservacionRepositoryPort {
  upsert(expedienteId: string, conservacion: ConservacionRiesgos): Promise<ConservacionRiesgos>;
  findByExpedienteId(expedienteId: string): Promise<ConservacionRiesgos | null>;
}
