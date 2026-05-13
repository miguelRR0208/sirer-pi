import { Usuario } from '../entities/usuario.entity';

export interface UsuarioRepositoryPort {
  findByUsername(username: string): Promise<Usuario | null>;
  findById(id: string): Promise<Usuario | null>;
  save(usuario: Usuario): Promise<Usuario>;
  darDeBaja(id: string, adminId: string): Promise<void>;
}
