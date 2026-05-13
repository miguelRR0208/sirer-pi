import { Injectable, Inject } from '@nestjs/common';
import { AuthDomainService } from '../../domain/auth.domain-service';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario.repository-port';
import { LoginOutput } from '../dto/login.dto';
import { CredencialesInvalidasException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class IniciarSesionUseCase {
  constructor(
    @Inject('UsuarioRepositoryPort')
    private readonly usuarioRepo: UsuarioRepositoryPort,
    private readonly authService: AuthDomainService,
  ) {}

  async execute(username: string, password: string): Promise<LoginOutput> {
    const usuario = await this.usuarioRepo.findByUsername(username);
    if (!usuario) {
      throw new CredencialesInvalidasException();
    }
    await this.authService.validarCredenciales(usuario, password);
    this.authService.verificarActivo(usuario);
    const accessToken = this.authService.generarToken(usuario);
    return { accessToken, rol: usuario.rol };
  }
}
