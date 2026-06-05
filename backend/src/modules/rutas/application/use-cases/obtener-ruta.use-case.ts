import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { RutaRepositoryPort } from '../../domain/ports/ruta.repository-port';
import { ExpedienteRepositoryPort } from '../../../expedientes/domain/ports/expediente.repository-port';
import { UbicacionOrmAdapter } from '../../../expedientes/infrastructure/adapters/persistence/ubicacion.typeorm-adapter';

@Injectable()
export class ObtenerRutaUseCase {
  constructor(
    @Inject('RutaRepositoryPort')
    private readonly rutaRepo: RutaRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly ubicacionAdapter: UbicacionOrmAdapter,
  ) {}

  async execute(rutaId: string, usuarioId: string, rol: string) {
    const ruta = await this.rutaRepo.findById(rutaId);
    if (!ruta) throw new NotFoundException({ mensaje: 'Ruta no encontrada' });

    const expedientes = (
      await Promise.all(
        ruta.expedienteIds.map(async (expId) => {
          const exp = await this.expedienteRepo.findByIdConPermiso(expId, usuarioId, rol);
          if (!exp) return null;
          const ubicacion = await this.ubicacionAdapter.findByExpedienteId(expId);
          return {
            id: exp.id,
            folio: exp.folio,
            nombreLugar: exp.nombreLugar,
            comunidad: exp.comunidad,
            estado: exp.estado,
            latDecimal: ubicacion?.latDecimal ?? null,
            lngDecimal: ubicacion?.lngDecimal ?? null,
          };
        }),
      )
    ).filter((e): e is NonNullable<typeof e> => e !== null);

    return {
      id: ruta.id,
      nombre: ruta.nombre,
      origen: ruta.origen,
      destino: ruta.destino,
      expedienteIds: ruta.expedienteIds,
      creadoPor: ruta.creadoPor,
      creadoEn: ruta.creadoEn,
      modificadoEn: ruta.modificadoEn,
      expedientes,
    };
  }
}
