import { IsDateString, IsString, IsOptional, IsNumber, IsArray } from 'class-validator';

export class EditarDatosTecnicosDto {
  @IsDateString() fechaLevantamiento: Date;
  @IsString() horaInicio: string;
  @IsString() horaFin: string;
  @IsOptional() @IsNumber() numeroFotografias?: number;
  @IsOptional() @IsNumber() numeroGrabaciones?: number;
  @IsOptional() @IsString() duracionTotalGrabaciones?: string;
  @IsOptional() @IsNumber() numeroGeorreferencias?: number;
  @IsArray() @IsString({ each: true }) integrantesEquipo: string[];
  @IsOptional() @IsString() comentariosFinales?: string;
}

export interface EditarDatosTecnicosInput extends EditarDatosTecnicosDto {
  expedienteId: string;
}

export interface EditarDatosTecnicosOutput {
  expedienteId: string;
  fichaFisicaCargada: boolean;
}
