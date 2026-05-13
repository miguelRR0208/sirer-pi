import { Usuario } from '../entities/usuario.entity';

export interface UsuarioRepositoryPort {
  findByUsername(username: string): Promise<Usuario | null>;
  findById(id: string): Promise<Usuario | null>;
}
