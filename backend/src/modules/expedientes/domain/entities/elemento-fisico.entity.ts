export type FormaElemento =
  | 'nacimiento_de_agua' | 'ojo_de_agua' | 'manantial' | 'rio' | 'arroyo'
  | 'estanque' | 'planta' | 'arbol' | 'camino' | 'vereda' | 'sendero'
  | 'lugar_de_limpia' | 'cuerpo_rocoso' | 'piedra' | 'penasco' | 'barranco'
  | 'cueva' | 'monolito' | 'pozo';

export class ElementoFisico {
  id: string;
  expedienteId: string;
  tipo: 'Natural' | 'Natural transformado';
  forma: FormaElemento;
  ancestroDeidad: string | null;
  usoLugar: string | null;
  caracteristicas: string | null;
  elementosLugar: string | null;
  largoM: number | null;
  anchoM: number | null;
  altoM: number | null;
  perimetroM: number | null;
}
