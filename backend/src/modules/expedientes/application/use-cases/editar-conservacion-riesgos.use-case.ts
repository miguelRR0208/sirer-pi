import { Injectable, Inject } from '@nestjs/common';
import { ConservacionRepositoryPort } from '../../domain/ports/conservacion.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { ConservacionRiesgos } from '../../domain/entities/conservacion-riesgos.entity';
import { EditarConservacionInput, EditarConservacionOutput } from '../dto/editar-conservacion.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EditarConservacionRiesgosUseCase {
  constructor(
    @Inject('ConservacionRepositoryPort')
    private readonly conservacionRepo: ConservacionRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(expedienteId: string, input: EditarConservacionInput): Promise<EditarConservacionOutput> {
    const conservacion = new ConservacionRiesgos();
    conservacion.id = uuidv4();
    conservacion.expedienteId = expedienteId;
    conservacion.danosHumanos = input.danosHumanos ?? null;
    conservacion.danosNaturales = input.danosNaturales ?? null;
    conservacion.riesgosHumanos = input.riesgosHumanos ?? null;
    conservacion.riesgosNaturales = input.riesgosNaturales ?? null;
    conservacion.fechaActualizacion = new Date();

    await this.conservacionRepo.upsert(expedienteId, conservacion);

    return { expedienteId };
  }
}
