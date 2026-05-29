import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { EditarHistoriaOralInput, EditarHistoriaOralOutput } from '../dto/editar-historia-oral.dto';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';
import { HistoriaOralAdapter } from '../../infrastructure/adapters/persistence/historia-oral.typeorm-adapter';

@Injectable()
export class EditarHistoriaOralUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
    private readonly historiaOralAdapter: HistoriaOralAdapter,
  ) {}

  async execute(id: string, input: EditarHistoriaOralInput): Promise<EditarHistoriaOralOutput> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) throw new ExpedienteNoEncontradoException();

    this.domainService.validarEditable(expediente);
    this.domainService.validarHistoriaOral(input.historiaRelatos, input.informantes);

    await this.historiaOralAdapter.guardarHistoriaOral(
      id,
      input.historiaRelatos,
      input.informantes ?? [],
      input.rituales ?? [],
    );

    return { expedienteId: id };
  }
}
