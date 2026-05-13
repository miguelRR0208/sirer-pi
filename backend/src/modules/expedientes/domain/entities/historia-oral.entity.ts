export type TipoRitual = 'peregrinacion' | 'fiesta' | 'ceremonia' | 'rito' | 'ofrenda' | 'recoleccion' | 'caceria' | 'campamentos' | 'otro';

export interface Informante {
  nombre: string;
  procedencia?: string;
  cargoRol?: string;
}

export interface Ritual {
  tipo: TipoRitual;
  tipoPersonalizado?: string;
  nombre: string;
  temporalidad?: string;
  descripcion?: string;
}

export class HistoriaOral {
  id: string;
  expedienteId: string;
  historiaRelatos: string | null;
  informantes: Informante[];
  rituales: Ritual[];
  fechaActualizacion: Date;
}
