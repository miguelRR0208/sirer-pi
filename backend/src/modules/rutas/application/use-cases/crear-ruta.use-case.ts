import { Injectable, Inject } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RutaRepositoryPort } from '../../domain/ports/ruta.repository-port';
import { Ruta } from '../../domain/entities/ruta.entity';
import { CrearRutaInput } from '../dto/crear-ruta.dto';

@Injectable()
export class CrearRutaUseCase {
  constructor(
    @Inject('RutaRepositoryPort')
    private readonly rutaRepo: RutaRepositoryPort,
  ) {}

  async execute(input: CrearRutaInput): Promise<Ruta> {
    const ruta = new Ruta();
    ruta.id = uuidv4();
    ruta.nombre = input.nombre;
    ruta.origen = input.origen;
    ruta.destino = input.destino;
    ruta.expedienteIds = input.expedienteIds ?? [];
    ruta.creadoPor = input.creadoPor;
    return this.rutaRepo.save(ruta);
  }
}
