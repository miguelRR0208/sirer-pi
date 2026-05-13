import { Injectable, Inject } from '@nestjs/common';
import { DatosTecnicosRepositoryPort } from '../../domain/ports/datos-tecnicos.repository-port';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { DatosTecnicos } from '../../domain/entities/datos-tecnicos.entity';
import { EditarDatosTecnicosInput, EditarDatosTecnicosOutput } from '../dto/editar-datos-tecnicos.dto';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EditarDatosTecnicosUseCase {
  constructor(
    @Inject('DatosTecnicosRepositoryPort')
    private readonly datosTecnicosRepo: DatosTecnicosRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(expedienteId: string, input: EditarDatosTecnicosInput): Promise<EditarDatosTecnicosOutput> {
    const expediente = await this.expedienteRepo.findById(expedienteId);
    if (!expediente) throw new ExpedienteNoEncontradoException();

    this.domainService.validarEditable(expediente);
    this.domainService.validarDatosTecnicos(input);

    const datos = new DatosTecnicos();
    datos.id = uuidv4();
    datos.expedienteId = expedienteId;
    datos.fechaLevantamiento = input.fechaLevantamiento;
    datos.horaInicio = input.horaInicio;
    datos.horaFin = input.horaFin;
    datos.numeroFotografias = input.numeroFotografias ?? null;
    datos.numeroGrabaciones = input.numeroGrabaciones ?? null;
    datos.duracionTotalGrabaciones = input.duracionTotalGrabaciones ?? null;
    datos.numeroGeorreferencias = input.numeroGeorreferencias ?? null;
    datos.integrantesEquipo = input.integrantesEquipo;
    datos.comentariosFinales = input.comentariosFinales ?? null;
    datos.fechaActualizacion = new Date();

    await this.datosTecnicosRepo.upsert(expedienteId, datos);

    const fichaFisicaCargada = await this.expedienteRepo.verificarCompletitud(expedienteId);
    return { expedienteId, fichaFisicaCargada };
  }
}
