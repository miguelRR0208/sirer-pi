import { IsDateString, IsString, IsOptional, IsNumber, IsArray } from 'class-validator';

export class EditarDatosTecnicosDto {
  @IsOptional() @IsDateString() fechaLevantamiento?: Date;
  @IsOptional() @IsString() horaInicio?: string;
  @IsOptional() @IsString() horaFin?: string;
  @IsOptional() @IsNumber() numeroFotografias?: number;
  @IsOptional() @IsNumber() numeroGrabaciones?: number;
  @IsOptional() @IsString() duracionTotalGrabaciones?: string;
  @IsOptional() @IsNumber() numeroGeorreferencias?: number;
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
