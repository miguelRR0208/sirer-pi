import { IsString, IsNotEmpty, IsArray, IsUUID, IsOptional } from 'class-validator';

export class CrearRutaDto {
  @IsString() @IsNotEmpty()
  nombre: string;

  @IsString() @IsNotEmpty()
  origen: string;

  @IsString() @IsNotEmpty()
  destino: string;

  @IsArray() @IsUUID('4', { each: true }) @IsOptional()
  expedienteIds?: string[];
}

export interface CrearRutaInput extends CrearRutaDto {
  creadoPor: string;
}
