import { Injectable, Inject } from '@nestjs/common';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario.repository-port';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { UsuarioNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class DarDeAltaUsuarioUseCase {
  constructor(
    @Inject('UsuarioRepositoryPort')
    private readonly usuarioRepo: UsuarioRepositoryPort,
    private readonly domainService: UsuarioDomainService,
  ) {}

  async execute(id: string): Promise<{ id: string; activo: true }> {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new UsuarioNoEncontradoException();
    }
    this.domainService.validarAlta(usuario);
    await this.usuarioRepo.darDeAlta(id);
    return { id, activo: true };
  }
}
