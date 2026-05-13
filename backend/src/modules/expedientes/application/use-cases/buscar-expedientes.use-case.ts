import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort, BusquedaExpedienteInput } from '../../domain/ports/expediente.repository-port';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class BuscarExpedientesUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
  ) {}

  async execute(filtros: BusquedaExpedienteInput, usuarioId: string, rol: string) {
    const { items, total } = await this.expedienteRepo.buscar(filtros, { rol, usuarioId });
    return { resultados: items, total };
  }

  async getById(id: string, usuarioId: string, rol: string) {
    const expediente = await this.expedienteRepo.findByIdConPermiso(id, usuarioId, rol);
    if (!expediente) {
      throw new ExpedienteNoEncontradoException();
    }
    return expediente;
  }
}
