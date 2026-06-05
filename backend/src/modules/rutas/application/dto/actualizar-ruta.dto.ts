import { IsString, IsNotEmpty, IsArray, IsUUID, IsOptional } from 'class-validator';

export class ActualizarRutaDto {
  @IsString() @IsNotEmpty() @IsOptional()
  nombre?: string;

  @IsString() @IsNotEmpty() @IsOptional()
  origen?: string;

  @IsString() @IsNotEmpty() @IsOptional()
  destino?: string;

  @IsArray() @IsUUID('4', { each: true }) @IsOptional()
  expedienteIds?: string[];
}
