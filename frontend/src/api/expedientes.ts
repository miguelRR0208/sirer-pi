import client, { API_BASE } from './client';
import type { Expediente, PaginatedResponse } from '../types';

export const expedientesApi = {
  listar: (pagina = 1, limite = 20, busqueda?: string, estado?: string) =>
    client.get<PaginatedResponse<Expediente>>('/expedientes', {
      params: { pagina, limite, busquedaGeneral: busqueda || undefined, estado: estado || undefined },
    }).then((r) => r.data),

  obtener: (id: string) =>
    client.get<Expediente>(`/expedientes/${id}`).then((r) => r.data),

  crear: (datos: { puebloOriginario: string; comunidad: string; nombreLugar: string }) =>
    client.post<{ id: string; folio: string; estado: string; fechaCreacion: string }>('/expedientes', datos).then((r) => r.data),

  editarSeccion: (id: string, seccion: string, datos: object) =>
    client.patch<Expediente>(`/expedientes/${id}`, { seccion, datos }).then((r) => r.data),

  editarDatosGenerales: (id: string, datos: object) =>
    client.patch(`/expedientes/${id}/datos-generales`, datos).then((r) => r.data),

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

  cargarMultimedia: (id: string, archivos: File[], seccion?: string) => {
    const form = new FormData();
    archivos.forEach((f) => form.append('archivos', f));
    const url = seccion ? `/expedientes/${id}/multimedia?seccion=${encodeURIComponent(seccion)}` : `/expedientes/${id}/multimedia`;
    return client.post(url, form).then((r) => r.data);
  },

  cargarArchivoConProgreso: (
    id: string,
    archivo: File,
    seccion: string | undefined,
    onProgress: (pct: number) => void,
  ): Promise<{ archivosGuardados: number; ids: string[] }> => {
    const form = new FormData();
    form.append('archivos', archivo);
    const url = seccion ? `/expedientes/${id}/multimedia?seccion=${encodeURIComponent(seccion)}` : `/expedientes/${id}/multimedia`;
    return client.post(url, form, {
      onUploadProgress: (e) => {
        if (e.total) onProgress(Math.round((e.loaded * 100) / e.total));
      },
    }).then((r) => r.data);
  },

  cambiarEstado: (id: string, estado: 'Borrador') =>
    client.patch(`/expedientes/${id}/estado`, { estado }).then((r) => r.data),

  revertirBorrador: (id: string) =>
    client.patch(`/expedientes/${id}/revertir-borrador`, {}).then((r) => r.data),

  eliminarFichaPDF: (id: string) =>
    client.delete(`/expedientes/${id}/ficha-pdf`).then((r) => r.data),

  misExpedientes: () =>
    client.get<Array<{ id: string; folio: string; nombreLugar: string; comunidad: string; puebloOriginario: string; estado: string; fechaCreacion: string }>>('/catalogo/mis-expedientes').then((r) => r.data),

  exportarCatalogo: (expedienteId: string, secciones: string[], incluirArchivos: boolean) =>
    client.post('/catalogo/exportar', { expedienteId, secciones, incluirArchivos }, { responseType: 'blob' }).then((r) => r.data as Blob),

  obtenerSecciones: (id: string) =>
    client.get(`/expedientes/${id}/secciones`).then((r) => r.data),

  publicar: (id: string) =>
    client.post<{ publicado: boolean }>(`/expedientes/${id}/publicar`).then((r) => r.data),

  despublicar: (id: string) =>
    client.post<{ publicado: boolean }>(`/expedientes/${id}/despublicar`).then((r) => r.data),

  asignarAutoridades: (id: string, autoridadesIds: string[]) =>
    client.patch(`/expedientes/${id}/autoridades`, { autoridadesIds }).then((r) => r.data),

  asignarInvestigadores: (id: string, autoridadesIds: string[]) =>
    client.patch(`/expedientes/${id}/investigadores`, { autoridadesIds }).then((r) => r.data),

  completar: (id: string) =>
    client.post<{ estado: string }>(`/expedientes/${id}/completar`).then((r) => r.data),

  cargarFichaPDF: (id: string, archivo: File) => {
    const form = new FormData();
    form.append('ficha', archivo);
    return client.post(`/expedientes/${id}/ficha-pdf`, form).then((r) => r.data);
  },

  listarMultimedia: (id: string) =>
    client.get<Array<{ id: string; nombre: string; mimeType: string; tipo: string; seccion: string | null; tamanoBytes: number }>>(`/expedientes/${id}/multimedia`).then((r) => r.data),

  urlMultimedia: (expedienteId: string, archivoId: string) =>
    `${API_BASE}/expedientes/${expedienteId}/multimedia/${archivoId}`,

  eliminarMultimedia: (expedienteId: string, archivoId: string) =>
    client.delete(`/expedientes/${expedienteId}/multimedia/${archivoId}`).then((r) => r.data),
};
