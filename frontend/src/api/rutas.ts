import client from './client';
import type { Ruta, RutaDetalle, PaginatedResponse } from '../types';

export const rutasApi = {
  listar: (pagina = 1, limite = 20) =>
    client
      .get<PaginatedResponse<Ruta>>('/rutas', { params: { pagina, limite } })
      .then((r) => r.data),

  obtener: (id: string) =>
    client.get<RutaDetalle>(`/rutas/${id}`).then((r) => r.data),

  crear: (datos: { nombre: string; origen: string; destino: string; expedienteIds: string[] }) =>
    client.post<Ruta>('/rutas', datos).then((r) => r.data),

  actualizar: (id: string, datos: { nombre?: string; origen?: string; destino?: string; expedienteIds?: string[] }) =>
    client.patch<Ruta>(`/rutas/${id}`, datos).then((r) => r.data),

  eliminar: (id: string) =>
    client.delete(`/rutas/${id}`).then((r) => r.data),
};
