import client from './client';
import type { Usuario, PaginatedResponse, Rol } from '../types';

export const usuariosApi = {
  listar: (pagina = 1, limite = 20) =>
    client.get<PaginatedResponse<Usuario>>('/usuarios', {
      params: { pagina, limite },
    }).then((r) => r.data),

  obtener: (id: string) =>
    client.get<Usuario>(`/usuarios/${id}`).then((r) => r.data),

  crear: (datos: { username: string; email: string; password: string; nombreCompleto: string; rol: Rol; comunidad?: string }) =>
    client.post<Usuario>('/usuarios', datos).then((r) => r.data),

  editar: (id: string, datos: Partial<Pick<Usuario, 'nombreCompleto' | 'rol'>>) =>
    client.patch<Usuario>(`/usuarios/${id}`, datos).then((r) => r.data),

  darDeBaja: (id: string) =>
    client.patch(`/usuarios/${id}/baja`).then((r) => r.data),

  darDeAlta: (id: string) =>
    client.patch(`/usuarios/${id}/alta`).then((r) => r.data),

  eliminar: (id: string) =>
    client.delete(`/usuarios/${id}`).then((r) => r.data),

  perfil: () =>
    client.get<Usuario>('/usuarios/perfil').then((r) => r.data),

  buscarAutoridadesIndigenas: (q?: string) =>
    client.get<{ resultados: Array<{ id: string; nombreCompleto: string; username: string; comunidad?: string }> }>(
      '/usuarios/buscar-autoridades',
      { params: q ? { q } : undefined },
    ).then((r) => r.data),

  buscarInvestigadores: (q?: string) =>
    client.get<{ resultados: Array<{ id: string; nombreCompleto: string; username: string; comunidad?: string; rol?: string }> }>(
      '/usuarios/buscar-investigadores',
      { params: q ? { q } : undefined },
    ).then((r) => r.data),

  buscarParticipantes: (q?: string) =>
    client.get<{ resultados: Array<{ id: string; nombreCompleto: string; username: string; comunidad?: string; rol?: string }> }>(
      '/usuarios/buscar-participantes',
      { params: q ? { q } : undefined },
    ).then((r) => r.data),

  buscarPorIds: (ids: string[]) =>
    client.get<{ resultados: Array<{ id: string; nombreCompleto: string; username: string; comunidad?: string; rol?: string }> }>(
      '/usuarios/por-ids',
      { params: { ids: ids.join(',') } },
    ).then((r) => r.data),
};
