import client from './client';
import type { Expediente, PaginatedResponse } from '../types';

export const expedientesApi = {
  listar: (pagina = 1, porPagina = 20, busqueda?: string) =>
    client.get<PaginatedResponse<Expediente>>('/expedientes', {
      params: { pagina, porPagina, busqueda },
    }).then((r) => r.data),

  obtener: (id: string) =>
    client.get<Expediente>(`/expedientes/${id}`).then((r) => r.data),

  crear: (datos: Partial<Expediente>) =>
    client.post<Expediente>('/expedientes', datos).then((r) => r.data),

  editarSeccion: (id: string, seccion: string, datos: object) =>
    client.patch<Expediente>(`/expedientes/${id}`, { seccion, ...datos }).then((r) => r.data),

  eliminar: (id: string) =>
    client.delete(`/expedientes/${id}`).then((r) => r.data),

  clasificarVisibilidad: (id: string, secciones: Record<string, string>) =>
    client.patch(`/expedientes/${id}/visibilidad`, secciones).then((r) => r.data),

  editarUbicacion: (id: string, datos: object) =>
    client.patch(`/expedientes/${id}/ubicacion`, datos).then((r) => r.data),

  editarHistoriaOral: (id: string, datos: object) =>
    client.patch(`/expedientes/${id}/historia-oral`, datos).then((r) => r.data),

  editarElementos: (id: string, datos: object) =>
    client.put(`/expedientes/${id}/elementos-fisicos`, datos).then((r) => r.data),

  editarConservacion: (id: string, datos: object) =>
    client.patch(`/expedientes/${id}/conservacion`, datos).then((r) => r.data),

  editarDatosTecnicos: (id: string, datos: object) =>
    client.patch(`/expedientes/${id}/datos-tecnicos`, datos).then((r) => r.data),

  editarAval: (id: string, datos: object) =>
    client.put(`/expedientes/${id}/aval-comunitario`, datos).then((r) => r.data),

  cargarMultimedia: (id: string, archivos: File[]) => {
    const form = new FormData();
    archivos.forEach((f) => form.append('archivos', f));
    return client.post(`/expedientes/${id}/multimedia`, form).then((r) => r.data);
  },

  cargarFichaPDF: (id: string, archivo: File) => {
    const form = new FormData();
    form.append('ficha', archivo);
    return client.post(`/expedientes/${id}/ficha-pdf`, form).then((r) => r.data);
  },
};
