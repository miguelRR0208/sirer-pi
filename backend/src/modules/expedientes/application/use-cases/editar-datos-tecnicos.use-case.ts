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

    const existing = await this.datosTecnicosRepo.findByExpedienteId(expedienteId);
    const datos = new DatosTecnicos();
    datos.id = existing?.id ?? uuidv4();
    datos.expedienteId = expedienteId;
    datos.fechaLevantamiento = input.fechaLevantamiento ?? existing?.fechaLevantamiento ?? null;
    datos.horaInicio = input.horaInicio ?? existing?.horaInicio ?? '';
    datos.horaFin = input.horaFin ?? existing?.horaFin ?? '';
    datos.numeroFotografias = input.numeroFotografias ?? existing?.numeroFotografias ?? null;
    datos.fotoArchivoDesde = input.fotoArchivoDesde ?? existing?.fotoArchivoDesde ?? null;
    datos.fotoArchivoHasta = input.fotoArchivoHasta ?? existing?.fotoArchivoHasta ?? null;
    datos.numeroGrabaciones = input.numeroGrabaciones ?? existing?.numeroGrabaciones ?? null;
    datos.grabacionArchivoDesde = input.grabacionArchivoDesde ?? existing?.grabacionArchivoDesde ?? null;
    datos.grabacionArchivoHasta = input.grabacionArchivoHasta ?? existing?.grabacionArchivoHasta ?? null;
    datos.duracionTotalGrabaciones = input.duracionTotalGrabaciones ?? existing?.duracionTotalGrabaciones ?? null;
    datos.numeroGeorreferencias = input.numeroGeorreferencias ?? existing?.numeroGeorreferencias ?? null;
    datos.geoArchivoDesde = input.geoArchivoDesde ?? existing?.geoArchivoDesde ?? null;
    datos.geoArchivoHasta = input.geoArchivoHasta ?? existing?.geoArchivoHasta ?? null;
    datos.integrantesEquipo = input.integrantesEquipo ?? existing?.integrantesEquipo ?? [];
    datos.comentariosFinales = input.comentariosFinales ?? existing?.comentariosFinales ?? null;
    datos.fechaActualizacion = new Date();

    await this.datosTecnicosRepo.upsert(expedienteId, datos);

    const fichaFisicaCargada = await this.expedienteRepo.verificarCompletitud(expedienteId);
    return { expedienteId, fichaFisicaCargada };
  }
}
