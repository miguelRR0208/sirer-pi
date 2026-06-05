export type EstadoExpediente = 'Borrador' | 'En revisión' | 'Completo' | 'Eliminado';

export type PuebloOriginario = 'Wixárika' | "O'dam" | "A'udam" | 'Náayeri' | 'Mexikan';

export const PUEBLOS_ORIGINARIOS: PuebloOriginario[] = ['Wixárika', "O'dam", "A'udam", 'Náayeri', 'Mexikan'];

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
  puebloOriginario: PuebloOriginario;
  nucleoAgrario: string | null;
  comunidad: string;
  numeroLevantamiento: string | null;
  fechaLevantamiento: Date | null;
  tipoEspacio: TipoEspacio | null;
  tipoEspacioPersonalizado: string | null;
  nombreLugar: string;
  alias: string | null;
  comoSeLlega: string | null;
  descripcionConformacion: string | null;
  estado: EstadoExpediente;
  investigadorId: string;
  autoridadesAsignadas: string[];
  investigadoresAsignados: string[];
  bajaPor: string | null;
  fechaBaja: Date | null;
  fichaFisicaCargada: boolean;
  publicado: boolean;
  fechaCreacion: Date;
  fechaUltimaModificacion: Date;
}
