import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class BusquedaExpedienteQueryDto {
  @IsOptional() @IsString() puebloOriginario?: string;
  @IsOptional() @IsString() comunidad?: string;
  @IsOptional() @IsString() nombreLugar?: string;
  @IsOptional() @IsString() tipoEspacio?: string;
  @IsOptional() @IsString() estado?: string;
  @IsOptional() @IsString() folio?: string;
  @IsOptional() @IsString() numeroLevantamiento?: string;
  @IsOptional() @IsString() busquedaGeneral?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) pagina?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(1) limite?: number;
}

export interface BusquedaExpedienteOutput {
  resultados: any[];
  total: number;
}
