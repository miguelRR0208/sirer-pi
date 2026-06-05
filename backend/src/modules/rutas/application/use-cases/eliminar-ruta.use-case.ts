import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { RutaRepositoryPort } from '../../domain/ports/ruta.repository-port';

@Injectable()
export class EliminarRutaUseCase {
  constructor(
    @Inject('RutaRepositoryPort')
    private readonly rutaRepo: RutaRepositoryPort,
  ) {}

  async execute(id: string) {
    const ruta = await this.rutaRepo.findById(id);
    if (!ruta) throw new NotFoundException({ mensaje: 'Ruta no encontrada' });
    await this.rutaRepo.delete(id);
    return { mensaje: 'Ruta eliminada' };
  }
}
