import client from './client';
import type { Usuario, PaginatedResponse } from '../types';

export const usuariosApi = {
  listar: (pagina = 1, porPagina = 20) =>
    client.get<PaginatedResponse<Usuario>>('/usuarios', {
      params: { pagina, porPagina },
    }).then((r) => r.data),

  obtener: (id: string) =>
    client.get<Usuario>(`/usuarios/${id}`).then((r) => r.data),

  crear: (datos: Partial<Usuario> & { contrasena: string }) =>
    client.post<Usuario>('/usuarios', datos).then((r) => r.data),

  editar: (id: string, datos: Partial<Usuario>) =>
    client.patch<Usuario>(`/usuarios/${id}`, datos).then((r) => r.data),

  darDeBaja: (id: string) =>
    client.delete(`/usuarios/${id}`).then((r) => r.data),

  perfil: () =>
    client.get<Usuario>('/usuarios/perfil').then((r) => r.data),
};
