import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { SeccionExpediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

export interface EditarExpedienteOutput {
  id: string;
  fechaActualizacion: Date;
}

@Injectable()
export class EditarExpedienteUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(
    id: string,
    seccion: SeccionExpediente,
    input: any,
    usuarioId: string,
  ): Promise<EditarExpedienteOutput> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) {
      throw new ExpedienteNoEncontradoException();
    }
    this.domainService.validarEditable(expediente);
    this.domainService.validarCamposObligatorios(seccion, input);
    const actualizado = await this.expedienteRepo.updateSeccion(id, seccion, input);
    return { id: actualizado.id, fechaActualizacion: actualizado.fechaUltimaModificacion };
  }
}
