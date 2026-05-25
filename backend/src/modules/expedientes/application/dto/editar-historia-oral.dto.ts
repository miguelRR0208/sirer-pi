import { IsOptional, IsString, IsArray, ValidateNested, IsIn, MaxLength, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { TipoRitual } from '../../domain/entities/historia-oral.entity';

const TIPOS_RITUAL: TipoRitual[] = ['peregrinacion', 'fiesta', 'ceremonia', 'rito', 'ofrenda', 'recoleccion', 'caceria', 'campamentos', 'otro'];

export class InformanteDto {
  @IsString() nombre: string;
  @IsOptional() @IsString() procedencia?: string;
  @IsOptional() @IsString() cargoRol?: string;
}

export class RitualDto {
  @IsIn(TIPOS_RITUAL) tipo: TipoRitual;
  @IsOptional() @IsString() tipoPersonalizado?: string;
  @IsString() nombre: string;
  @IsOptional() @IsString() temporalidad?: string;
  @IsOptional() @IsString() descripcion?: string;
}

export class ArchivoAudioVideoDto {
  @IsString() nombre: string;
  @IsString() mimeType: string;
  @IsNumber() tamanoBytes: number;
  @IsString() contenidoBase64: string;
}

export class EditarHistoriaOralDto {
  @IsOptional() @IsString() @MaxLength(5000) historiaRelatos?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => InformanteDto)
  informantes?: InformanteDto[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => RitualDto)
  rituales?: RitualDto[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => ArchivoAudioVideoDto)
  archivosAudioVideo?: ArchivoAudioVideoDto[];
}

export interface EditarHistoriaOralInput extends EditarHistoriaOralDto {
  expedienteId: string;
  archivosAudioVideo?: Array<{ nombre: string; mimeType: string; tamanoBytes: number; contenidoBase64: string }>;
}

export interface EditarHistoriaOralOutput {
  expedienteId: string;
  archivosGuardados: number;
}
