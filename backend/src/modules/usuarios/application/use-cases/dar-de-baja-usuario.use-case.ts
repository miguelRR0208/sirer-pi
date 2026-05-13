import { Injectable, Inject } from '@nestjs/common';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario.repository-port';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { DarDeBajaOutput } from '../dto/dar-de-baja.dto';
import { UsuarioNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class DarDeBajaUsuarioUseCase {
  constructor(
    @Inject('UsuarioRepositoryPort')
    private readonly usuarioRepo: UsuarioRepositoryPort,
    private readonly domainService: UsuarioDomainService,
  ) {}

  async execute(id: string, adminId: string): Promise<DarDeBajaOutput> {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new UsuarioNoEncontradoException();
    }
    this.domainService.validarBaja(usuario);
    await this.usuarioRepo.darDeBaja(id, adminId);
    return { id, activo: false, fechaBaja: new Date(), bajaPor: adminId };
  }
}
