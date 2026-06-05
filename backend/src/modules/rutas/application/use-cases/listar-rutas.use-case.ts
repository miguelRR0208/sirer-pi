import { Injectable, Inject } from '@nestjs/common';
import { RutaRepositoryPort } from '../../domain/ports/ruta.repository-port';

@Injectable()
export class ListarRutasUseCase {
  constructor(
    @Inject('RutaRepositoryPort')
    private readonly rutaRepo: RutaRepositoryPort,
  ) {}

  async execute(pagina: number, limite: number) {
    const { items, total } = await this.rutaRepo.buscar(pagina, limite);
    return { resultados: items, total };
  }
}
