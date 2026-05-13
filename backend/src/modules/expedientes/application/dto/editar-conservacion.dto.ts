import { IsOptional, IsString, IsArray, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class FotoDto {
  @IsString() nombre: string;
  @IsIn(['image/jpeg', 'image/png', 'image/heic']) mimeType: string;
  @IsString() contenidoBase64: string;
  tamanoBytes: number;
}

export class EditarConservacionDto {
  @IsOptional() @IsString() danosHumanos?: string;
  @IsOptional() @IsString() danosNaturales?: string;
  @IsOptional() @IsString() riesgosHumanos?: string;
  @IsOptional() @IsString() riesgosNaturales?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => FotoDto)
  fotosEvidencia?: FotoDto[];
}

export interface EditarConservacionInput extends EditarConservacionDto {
  expedienteId: string;
}

export interface EditarConservacionOutput {
  expedienteId: string;
  fotosGuardadas: number;
}
