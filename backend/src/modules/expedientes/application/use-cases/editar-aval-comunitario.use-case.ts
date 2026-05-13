import { Injectable, Inject } from '@nestjs/common';
import { AvalRepositoryPort } from '../../domain/ports/aval.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { AvalComunitario } from '../../domain/entities/aval-comunitario.entity';
import { EditarAvalComunitarioInput, EditarAvalComunitarioOutput } from '../dto/editar-aval-comunitario.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EditarAvalComunitarioUseCase {
  constructor(
    @Inject('AvalRepositoryPort')
    private readonly avalRepo: AvalRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(expedienteId: string, input: EditarAvalComunitarioInput): Promise<EditarAvalComunitarioOutput> {
    this.domainService.validarRolAval(input.usuarioRol);

    const aval = new AvalComunitario();
    aval.id = uuidv4();
    aval.expedienteId = expedienteId;
    aval.autoridad = input.autoridad;
    aval.participantes = input.participantes;
    aval.fechaActualizacion = new Date();

    const guardado = await this.avalRepo.upsert(expedienteId, aval);
    return { expedienteId, participantesGuardados: guardado.participantes.length };
  }
}
