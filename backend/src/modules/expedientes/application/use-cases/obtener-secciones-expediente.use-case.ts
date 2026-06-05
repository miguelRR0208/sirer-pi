import { Injectable, Inject } from '@nestjs/common';
import { ElementoRepositoryPort } from '../../domain/ports/elemento.repository-port';
import { ConservacionRepositoryPort } from '../../domain/ports/conservacion.repository-port';
import { DatosTecnicosRepositoryPort } from '../../domain/ports/datos-tecnicos.repository-port';
import { AvalRepositoryPort } from '../../domain/ports/aval.repository-port';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { HistoriaOralAdapter } from '../../infrastructure/adapters/persistence/historia-oral.typeorm-adapter';
import { UbicacionOrmAdapter } from '../../infrastructure/adapters/persistence/ubicacion.typeorm-adapter';

@Injectable()
export class ObtenerSeccionesExpedienteUseCase {
  constructor(
    @Inject('ElementoRepositoryPort')
    private readonly elementoRepo: ElementoRepositoryPort,
    @Inject('ConservacionRepositoryPort')
    private readonly conservacionRepo: ConservacionRepositoryPort,
    @Inject('DatosTecnicosRepositoryPort')
    private readonly datosTecnicosRepo: DatosTecnicosRepositoryPort,
    @Inject('AvalRepositoryPort')
    private readonly avalRepo: AvalRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly historiaOralAdapter: HistoriaOralAdapter,
    private readonly ubicacionAdapter: UbicacionOrmAdapter,
  ) {}

  async execute(expedienteId: string) {
    const [historiaOral, elementos, conservacion, datosTecnicos, aval, ubicacion, expediente] = await Promise.all([
      this.historiaOralAdapter.findByExpedienteId(expedienteId),
      this.elementoRepo.findByExpedienteId(expedienteId),
      this.conservacionRepo.findByExpedienteId(expedienteId),
      this.datosTecnicosRepo.findByExpedienteId(expedienteId),
      this.avalRepo.findByExpedienteId(expedienteId),
      this.ubicacionAdapter.findByExpedienteId(expedienteId),
      this.expedienteRepo.findById(expedienteId),
    ]);

    return {
      historiaOral,
      elementos,
      conservacion,
      datosTecnicos,
      aval,
      ubicacion,
      descripcionConformacion: expediente?.descripcionConformacion ?? null,
    };
  }
}
