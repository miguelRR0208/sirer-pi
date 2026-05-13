import { Injectable, Inject } from '@nestjs/common';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario.repository-port';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { CrearUsuarioInput, CrearUsuarioOutput } from '../dto/crear-usuario.dto';
import { UsuarioDuplicadoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class CrearUsuarioUseCase {
  constructor(
    @Inject('UsuarioRepositoryPort')
    private readonly usuarioRepo: UsuarioRepositoryPort,
    private readonly domainService: UsuarioDomainService,
  ) {}

  async execute(input: CrearUsuarioInput): Promise<CrearUsuarioOutput> {
    const existente = await this.usuarioRepo.findByUsername(input.username);
    if (existente) {
      throw new UsuarioDuplicadoException();
    }
    const passwordHash = await this.domainService.hashPassword(input.password);
    const usuario = this.domainService.crearEntidad(input, passwordHash);
    const guardado = await this.usuarioRepo.save(usuario);
    return { id: guardado.id, username: guardado.username, rol: guardado.rol, activo: guardado.activo };
  }
}
