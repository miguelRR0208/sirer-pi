import { IsArray, IsIn, IsOptional, IsNumber, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FormaElemento } from '../../domain/entities/elemento-fisico.entity';

const TIPOS_ELEMENTO = ['Natural', 'Natural transformado'];
const FORMAS_ELEMENTO: FormaElemento[] = [
  'nacimiento_de_agua','ojo_de_agua','manantial','rio','arroyo',
  'estanque','planta','arbol','camino','vereda','sendero',
  'lugar_de_limpia','cuerpo_rocoso','piedra','penasco','barranco',
  'cueva','monolito','pozo',
];

export class ElementoFisicoDto {
  @IsIn(TIPOS_ELEMENTO) tipo: 'Natural' | 'Natural transformado';
  @IsIn(FORMAS_ELEMENTO) forma: FormaElemento;
  @IsOptional() @IsString() ancestroDeidad?: string;
  @IsOptional() @IsString() usoLugar?: string;
  @IsOptional() @IsString() caracteristicas?: string;
  @IsOptional() @IsString() elementosLugar?: string;
  @IsOptional() @IsNumber() largoM?: number;
  @IsOptional() @IsNumber() anchoM?: number;
  @IsOptional() @IsNumber() altoM?: number;
  @IsOptional() @IsNumber() perimetroM?: number;
}

export class EditarElementosFisicosDto {
  @IsArray() @ValidateNested({ each: true }) @Type(() => ElementoFisicoDto)
  elementos: ElementoFisicoDto[];
}

export interface EditarElementosFisicosInput {
  expedienteId: string;
  elementos: ElementoFisicoDto[];
}

export interface EditarElementosFisicosOutput {
  expedienteId: string;
  elementosGuardados: number;
}
