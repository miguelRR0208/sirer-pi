import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';

@Injectable()
export class DespublicarExpedienteUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
  ) {}

  async execute(expedienteId: string): Promise<{ publicado: boolean }> {
    const expediente = await this.expedienteRepo.findById(expedienteId);
    if (!expediente || expediente.estado === 'Eliminado') {
      throw new NotFoundException('Expediente no encontrado');
    }
    await this.expedienteRepo.despublicar(expedienteId);
    return { publicado: false };
  }
}
