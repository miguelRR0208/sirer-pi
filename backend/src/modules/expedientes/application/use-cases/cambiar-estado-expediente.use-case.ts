import { Injectable, Inject, HttpException, HttpStatus } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { Expediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class CambiarEstadoExpedienteUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
  ) {}

  async execute(id: string, nuevoEstado: string): Promise<Expediente> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) {
      throw new ExpedienteNoEncontradoException();
    }
    if (nuevoEstado !== 'Borrador') {
      throw new HttpException(
        { mensaje: 'El administrador solo puede cambiar expedientes al estado Borrador' },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    if (expediente.estado !== 'Completo') {
      throw new HttpException(
        { mensaje: 'Solo se puede regresar a Borrador un expediente en estado Completo' },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    return this.expedienteRepo.cambiarEstado(id, nuevoEstado);
  }

  async executeRevertir(id: string, usuarioId: string, rol: string): Promise<Expediente> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) {
      throw new ExpedienteNoEncontradoException();
    }
    if (rol === 'Investigador' && expediente.investigadorId !== usuarioId && !(expediente.investigadoresAsignados ?? []).includes(usuarioId)) {
      throw new HttpException({ mensaje: 'Sin permisos sobre este expediente' }, HttpStatus.FORBIDDEN);
    }
    if (rol === 'AutoridadIndigena' && !(expediente.autoridadesAsignadas ?? []).includes(usuarioId)) {
      throw new HttpException({ mensaje: 'Sin permisos sobre este expediente' }, HttpStatus.FORBIDDEN);
    }
    if (expediente.estado !== 'Completo') {
      throw new HttpException(
        { mensaje: 'Solo se puede regresar a Borrador un expediente en estado Completo' },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }
    return this.expedienteRepo.cambiarEstado(id, 'Borrador');
  }
}
