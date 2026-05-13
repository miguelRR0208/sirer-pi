import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

export interface EliminarExpedienteOutput {
  id: string;
  estado: 'Eliminado';
  fechaBaja: Date;
  bajaPor: string;
}

@Injectable()
export class EliminarExpedienteUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(id: string, usuarioId: string, rol: string): Promise<EliminarExpedienteOutput> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) {
      throw new ExpedienteNoEncontradoException();
    }
    this.domainService.validarPermisoBaja(expediente, usuarioId, rol);
    await this.expedienteRepo.darDeBaja(id, usuarioId);
    return {
      id,
      estado: 'Eliminado',
      fechaBaja: new Date(),
      bajaPor: usuarioId,
    };
  }
}
