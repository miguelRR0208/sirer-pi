import * as bcrypt from 'bcrypt';
import { Injectable } from '@nestjs/common';
import { Usuario, RolUsuario } from './entities/usuario.entity';
import { CrearUsuarioInput } from '../application/dto/crear-usuario.dto';
import { ModificarUsuarioInput } from '../application/dto/modificar-usuario.dto';
import {
  UsuarioYaInactivoException,
  UsuarioYaActivoException,
  CamposObligatoriosException,
} from '../../../shared/exceptions/domain.exceptions';
import { v4 as uuidv4 } from 'uuid';

const ROLES_VALIDOS: RolUsuario[] = ['Administrador', 'Investigador', 'AutoridadIndigena'];

@Injectable()
export class UsuarioDomainService {
  async hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 12);
  }

  crearEntidad(input: CrearUsuarioInput, passwordHash: string): Usuario {
    if (!input.username || !input.email || !input.password || !input.rol) {
      throw new CamposObligatoriosException(['username', 'email', 'password', 'rol']);
    }
    if (!ROLES_VALIDOS.includes(input.rol)) {
      throw new CamposObligatoriosException(['rol']);
    }
    const u = new Usuario();
    u.id = uuidv4();
    u.username = input.username;
    u.email = input.email;
    u.passwordHash = passwordHash;
    u.nombreCompleto = input.nombreCompleto;
    u.rol = input.rol;
    u.comunidad = input.comunidad || null;
    u.activo = true;
    u.bajaPor = null;
    u.fechaBaja = null;
    u.creadoEn = new Date();
    u.actualizadoEn = new Date();
    return u;
  }

  aplicarModificacion(usuario: Usuario, input: ModificarUsuarioInput, nuevoPasswordHash?: string): Usuario {
    if (input.rol && !ROLES_VALIDOS.includes(input.rol)) {
      throw new CamposObligatoriosException(['rol']);
    }
    if (input.nombreCompleto !== undefined) usuario.nombreCompleto = input.nombreCompleto;
    if (input.email !== undefined) usuario.email = input.email;
    if (input.rol !== undefined) usuario.rol = input.rol;
    if (input.comunidad !== undefined) usuario.comunidad = input.comunidad;
    if (nuevoPasswordHash) usuario.passwordHash = nuevoPasswordHash;
    usuario.actualizadoEn = new Date();
    return usuario;
  }

  validarBaja(usuario: Usuario): void {
    if (!usuario.activo) {
      throw new UsuarioYaInactivoException();
    }
  }

  validarAlta(usuario: Usuario): void {
    if (usuario.activo) {
      throw new UsuarioYaActivoException();
    }
  }
}
