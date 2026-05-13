import { ElementoFisico } from '../entities/elemento-fisico.entity';

export interface ElementoRepositoryPort {
  findByExpedienteId(expedienteId: string): Promise<ElementoFisico[]>;
  replaceAll(expedienteId: string, elementos: ElementoFisico[]): Promise<ElementoFisico[]>;
}
