import * as bcrypt from 'bcrypt';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Usuario, RolUsuario } from './entities/usuario.entity';
import {
  CredencialesInvalidasException,
  UsuarioInactivoException,
} from '../../../shared/exceptions/domain.exceptions';

@Injectable()
export class AuthDomainService {
  constructor(private readonly jwtService: JwtService) {}

  async validarCredenciales(usuario: Usuario, password: string): Promise<void> {
    const validas = await bcrypt.compare(password, usuario.passwordHash);
    if (!validas) {
      throw new CredencialesInvalidasException();
    }
  }

  verificarActivo(usuario: Usuario): void {
    if (!usuario.activo) {
      throw new UsuarioInactivoException();
    }
  }

  generarToken(usuario: Usuario): string {
    const payload = {
      sub: usuario.id,
      rol: usuario.rol,
      comunidad: usuario.comunidad,
      jti: require('uuid').v4(),
    };
    return this.jwtService.sign(payload);
  }

  extraerJti(token: string): string {
    const decoded = this.jwtService.decode(token) as any;
    return decoded?.jti;
  }

  extraerExpiracion(token: string): Date {
    const decoded = this.jwtService.decode(token) as any;
    return new Date(decoded?.exp * 1000);
  }
}
