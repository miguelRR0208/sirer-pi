import { Usuario } from '../entities/usuario.entity';

export interface UsuarioRepositoryPort {
  findByUsername(username: string): Promise<Usuario | null>;
  findByEmail(email: string): Promise<Usuario | null>;
  findById(id: string): Promise<Usuario | null>;
  findAll(): Promise<Usuario[]>;
  findByRol(rol: string, busqueda?: string): Promise<Usuario[]>;
  findByRoles(roles: string[], busqueda?: string): Promise<Usuario[]>;
  save(usuario: Usuario): Promise<Usuario>;
  darDeBaja(id: string, adminId: string): Promise<void>;
  darDeAlta(id: string): Promise<void>;
  delete(id: string): Promise<void>;
}
