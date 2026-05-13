import { Injectable, Inject } from '@nestjs/common';
import { UbicacionRepositoryPort } from '../../domain/ports/ubicacion.repository-port';
import { GeoDomainService } from '../../domain/geo.domain-service';
import { EditarUbicacionInput, EditarUbicacionOutput } from '../dto/editar-ubicacion.dto';

@Injectable()
export class EditarUbicacionGeograficaUseCase {
  constructor(
    @Inject('UbicacionRepositoryPort')
    private readonly ubicacionRepo: UbicacionRepositoryPort,
    private readonly domainService: GeoDomainService,
  ) {}

  async execute(expedienteId: string, input: EditarUbicacionInput): Promise<EditarUbicacionOutput> {
    this.domainService.validarCoordenadas(input.latDecimal, input.lngDecimal, input.utm);
    const ubicacion = this.domainService.construirUbicacion({ ...input, expedienteId });
    const guardada = await this.ubicacionRepo.upsert(expedienteId, ubicacion);
    return {
      expedienteId: guardada.expedienteId,
      coordenadasPunto:
        guardada.latDecimal !== null && guardada.lngDecimal !== null
          ? { lat: guardada.latDecimal, lng: guardada.lngDecimal }
          : undefined,
      puntosPoligonal: guardada.puntosPoligonal,
    };
  }
}
