import { Injectable, Inject } from '@nestjs/common';
import { UsuarioRepositoryPort } from '../../domain/ports/usuario.repository-port';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { ModificarUsuarioInput, ModificarUsuarioOutput } from '../dto/modificar-usuario.dto';
import { UsuarioNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

@Injectable()
export class ModificarUsuarioUseCase {
  constructor(
    @Inject('UsuarioRepositoryPort')
    private readonly usuarioRepo: UsuarioRepositoryPort,
    private readonly domainService: UsuarioDomainService,
  ) {}

  async execute(id: string, input: ModificarUsuarioInput, adminId: string): Promise<ModificarUsuarioOutput> {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) {
      throw new UsuarioNoEncontradoException();
    }
    const nuevoHash = input.password ? await this.domainService.hashPassword(input.password) : undefined;
    const actualizado = this.domainService.aplicarModificacion(usuario, input, nuevoHash);
    const guardado = await this.usuarioRepo.save(actualizado);
    return { id: guardado.id, rol: guardado.rol, fechaActualizacion: guardado.actualizadoEn };
  }
}
