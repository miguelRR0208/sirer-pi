export type RolUsuario = 'Administrador' | 'Investigador' | 'AutoridadIndigena';

export class Usuario {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  nombreCompleto: string;
  rol: RolUsuario;
  comunidad: string | null;
  activo: boolean;
  bajaPor: string | null;
  fechaBaja: Date | null;
  creadoEn: Date;
  actualizadoEn: Date;
}
