import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { RutaRepositoryPort } from '../../domain/ports/ruta.repository-port';
import { ActualizarRutaDto } from '../dto/actualizar-ruta.dto';

@Injectable()
export class ActualizarRutaUseCase {
  constructor(
    @Inject('RutaRepositoryPort')
    private readonly rutaRepo: RutaRepositoryPort,
  ) {}

  async execute(id: string, datos: ActualizarRutaDto) {
    const ruta = await this.rutaRepo.findById(id);
    if (!ruta) throw new NotFoundException({ mensaje: 'Ruta no encontrada' });
    return this.rutaRepo.update(id, datos);
  }
}
