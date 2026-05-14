import { Injectable, Inject } from '@nestjs/common';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario.repository-port';
import { UsuarioNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class EliminarUsuarioUseCase {
  constructor(
    @Inject('UsuarioRepositoryPort')
    private readonly usuarioRepo: UsuarioRepositoryPort,
  ) {}

  async execute(id: string): Promise<{ id: string; eliminado: true }> {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new UsuarioNoEncontradoException();
    }
    await this.usuarioRepo.delete(id);
    return { id, eliminado: true };
  }
}
