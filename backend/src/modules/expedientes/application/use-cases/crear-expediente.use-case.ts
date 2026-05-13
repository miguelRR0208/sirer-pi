import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { CrearExpedienteInput, CrearExpedienteOutput } from '../dto/crear-expediente.dto';

@Injectable()
export class CrearExpedienteUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(input: CrearExpedienteInput): Promise<CrearExpedienteOutput> {
    this.domainService.validarCamposBase(input.puebloOriginario, input.comunidad, input.nombreLugar);
    const expediente = this.domainService.crearEntidad(input);
    const guardado = await this.expedienteRepo.save(expediente);
    return {
      id: guardado.id,
      folio: guardado.folio,
      estado: guardado.estado,
      fechaCreacion: guardado.fechaCreacion,
    };
  }
}
