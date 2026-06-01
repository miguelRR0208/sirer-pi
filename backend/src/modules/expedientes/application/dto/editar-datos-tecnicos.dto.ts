import { IsDateString, IsString, IsOptional, IsNumber, IsArray } from 'class-validator';

export class EditarDatosTecnicosDto {
  @IsOptional() @IsDateString() fechaLevantamiento?: Date;
  @IsOptional() @IsString() horaInicio?: string;
  @IsOptional() @IsString() horaFin?: string;
  @IsOptional() @IsNumber() numeroFotografias?: number;
  @IsOptional() @IsString() fotoArchivoDesde?: string;
  @IsOptional() @IsString() fotoArchivoHasta?: string;
  @IsOptional() @IsNumber() numeroGrabaciones?: number;
  @IsOptional() @IsString() grabacionArchivoDesde?: string;
  @IsOptional() @IsString() grabacionArchivoHasta?: string;
  @IsOptional() @IsString() duracionTotalGrabaciones?: string;
  @IsOptional() @IsNumber() numeroGeorreferencias?: number;
  @IsOptional() @IsString() geoArchivoDesde?: string;
  @IsOptional() @IsString() geoArchivoHasta?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) integrantesEquipo?: string[];
  @IsOptional() @IsString() comentariosFinales?: string;
}

export interface EditarDatosTecnicosInput extends EditarDatosTecnicosDto {
  expedienteId: string;
}

export interface EditarDatosTecnicosOutput {
  expedienteId: string;
  fichaFisicaCargada: boolean;
}
