export type EstadoExpediente = 'Borrador' | 'En revisión' | 'Completo' | 'Eliminado';

export type TipoEspacio =
  | 'Sitio sagrado'
  | 'Lugar sagrado'
  | 'Centro Ceremonial'
  | 'Tukipa'
  | 'Ruta Sagrada'
  | 'Patio familiar'
  | 'Casa de reunión'
  | 'Capilla'
  | 'Teyupani'
  | 'Otro';

export type SeccionExpediente =
  | 'datos-generales'
  | 'ubicacion'
  | 'seccion3'
  | 'seccion4'
  | 'seccion5'
  | 'seccion6'
  | 'seccion7'
  | 'seccion8';

export class Expediente {
  id: string;
  folio: string;
  puebloOriginario: string;
  nucleoAgrario: string | null;
  comunidad: string;
  numeroLevantamiento: string | null;
  fechaLevantamiento: Date | null;
  tipoEspacio: TipoEspacio | null;
  tipoEspacioPersonalizado: string | null;
  nombreLugar: string;
  alias: string | null;
  comoSeLlega: string | null;
  estado: EstadoExpediente;
  investigadorId: string;
  bajaPor: string | null;
  fechaBaja: Date | null;
  fichaFisicaCargada: boolean;
  fechaCreacion: Date;
  fechaUltimaModificacion: Date;
}
