import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { EditarDatosGeneralesInput, EditarDatosGeneralesOutput } from '../dto/editar-datos-generales.dto';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class EditarDatosGeneralesUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(id: string, input: EditarDatosGeneralesInput): Promise<EditarDatosGeneralesOutput> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) {
      throw new ExpedienteNoEncontradoException();
    }
    this.domainService.validarEditable(expediente);
    const actualizado = this.domainService.aplicarDatosGenerales(expediente, input);
    const guardado = await this.expedienteRepo.save(actualizado);
    return { id: guardado.id, estado: guardado.estado, fechaActualizacion: guardado.fechaUltimaModificacion };
  }
}
