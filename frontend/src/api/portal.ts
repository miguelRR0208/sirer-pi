import client from './client';

interface RegistroPublico {
  id: string;
  folio: string;
  nombreLugar: string;
  comunidad: string;
  puebloOriginario: string;
  tipoEspacio: string | null;
  estado: string;
  fechaCreacion: string;
}

interface RespuestaPublica {
  registros: RegistroPublico[];
  total: number;
  pagina: number;
  limite: number;
}

export const portalApi = {
  buscar: (busqueda?: string, comunidad?: string, pagina = 1) =>
    client.get<RespuestaPublica>('/catalogo', {
      params: { busqueda: busqueda || undefined, comunidad: comunidad || undefined, pagina },
    }).then((r) => r.data),

  descargarCatalogo: (comunidad?: string) => {
    const params = new URLSearchParams();
    if (comunidad) params.set('comunidad', comunidad);
    const url = `/api/catalogo/generar?${params.toString()}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `catalogo-sirer-pi.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  },
};
