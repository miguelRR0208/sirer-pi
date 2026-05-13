import { IsString, IsEmail, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { RolUsuario } from '../../domain/entities/usuario.entity';

export class CrearUsuarioDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  nombreCompleto: string;

  @IsIn(['Administrador', 'Investigador', 'AutoridadIndigena'])
  rol: RolUsuario;

  @IsOptional()
  @IsString()
  comunidad?: string;
}

export interface CrearUsuarioInput {
  username: string;
  email: string;
  password: string;
  nombreCompleto: string;
  rol: RolUsuario;
  comunidad?: string;
}

export interface CrearUsuarioOutput {
  id: string;
  username: string;
  rol: RolUsuario;
  activo: boolean;
}
