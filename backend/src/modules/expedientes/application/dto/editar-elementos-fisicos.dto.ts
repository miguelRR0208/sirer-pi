import { IsArray, IsOptional, IsNumber, IsString, ValidateNested, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class ElementoFisicoDto {
  @IsString() tipo: string;
  @IsString() forma: string;
  @IsOptional() @IsString() ancestroDeidad?: string;
  @IsOptional() @IsString() ancestrosBiblioteca?: string;
  @IsOptional() @IsString() usoLugar?: string;
  @IsOptional() @IsString() descripcionUso?: string;
  @IsOptional() @IsString() caracteristicas?: string;
  @IsOptional() @IsString() elementosLugar?: string;
  @IsOptional() @IsString() medidasLongAlt?: string;
  @IsOptional() @IsNumber() largoM?: number;
  @IsOptional() @IsNumber() anchoM?: number;
  @IsOptional() @IsNumber() altoM?: number;
  @IsOptional() @IsNumber() perimetroM?: number;
}

export class EditarElementosFisicosDto {
  @IsArray() @ValidateNested({ each: true }) @Type(() => ElementoFisicoDto)
  elementos: ElementoFisicoDto[];

  @IsOptional() @IsString() @MaxLength(10000)
  descripcionLugar?: string;
}

export interface EditarElementosFisicosInput {
  expedienteId: string;
  elementos: ElementoFisicoDto[];
  descripcionLugar?: string;
}

export interface EditarElementosFisicosOutput {
  expedienteId: string;
  elementosGuardados: number;
}
