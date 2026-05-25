import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';

@Injectable()
export class PublicarExpedienteUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
  ) {}

  async execute(expedienteId: string): Promise<{ publicado: boolean }> {
    const expediente = await this.expedienteRepo.findById(expedienteId);
    if (!expediente || expediente.estado === 'Eliminado') {
      throw new NotFoundException('Expediente no encontrado');
    }
    if (expediente.estado !== 'Completo') {
      throw new BadRequestException('Solo se pueden publicar expedientes con estado Completo');
    }
    await this.expedienteRepo.publicar(expedienteId);
    return { publicado: true };
  }
}
