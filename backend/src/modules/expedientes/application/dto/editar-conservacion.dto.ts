import { IsOptional, IsString } from 'class-validator';

export class EditarConservacionDto {
  @IsOptional() @IsString() danosHumanos?: string;
  @IsOptional() @IsString() danosNaturales?: string;
  @IsOptional() @IsString() riesgosHumanos?: string;
  @IsOptional() @IsString() riesgosNaturales?: string;
}

export interface EditarConservacionInput extends EditarConservacionDto {
  expedienteId: string;
}

export interface EditarConservacionOutput {
  expedienteId: string;
}
