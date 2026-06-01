import { IsString, IsEmail, IsIn, IsOptional, MinLength } from 'class-validator';
import { RolUsuario } from '../../domain/entities/usuario.entity';

export class ModificarUsuarioDto {
  @IsOptional()
  @IsString()
  nombreCompleto?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsIn(['Administrador', 'Investigador', 'AutoridadIndigena'])
  rol?: RolUsuario;

  @IsOptional()
  @IsString()
  comunidad?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;
}

export interface ModificarUsuarioInput {
  nombreCompleto?: string;
  email?: string;
  rol?: RolUsuario;
  comunidad?: string;
  password?: string;
}

export interface ModificarUsuarioOutput {
  id: string;
  rol: RolUsuario;
  fechaActualizacion: Date;
}
