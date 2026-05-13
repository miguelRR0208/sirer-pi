import client from './client';
import type { Expediente, PaginatedResponse } from '../types';

export const portalApi = {
  buscar: (busqueda?: string, comunidad?: string, pagina = 1) =>
    client.get<PaginatedResponse<Expediente>>('/portal/registros', {
      params: { busqueda, comunidad, pagina },
    }).then((r) => r.data),

  obtener: (id: string) =>
    client.get<Expediente>(`/portal/registros/${id}`).then((r) => r.data),

  catalogo: (comunidad?: string, pagina = 1) =>
    client.get<PaginatedResponse<Expediente>>('/portal/catalogo', {
      params: { comunidad, pagina },
    }).then((r) => r.data),
};
