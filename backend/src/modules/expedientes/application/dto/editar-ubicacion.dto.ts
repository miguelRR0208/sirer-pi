import { IsString, IsOptional, IsNumber, IsIn, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class PuntoPoligonalDto {
  @IsString() puntoReferencia: string;
  @IsString() utm: string;
  @IsOptional() @IsNumber() margenError?: number;
  @IsOptional() @IsNumber() altura?: number;
}

export class EditarUbicacionDto {
  @IsOptional() @IsString() estado?: string;
  @IsOptional() @IsString() municipio?: string;
  @IsOptional() @IsString() localidad?: string;
  @IsOptional() @IsString() tipoPropiedad?: string;
  @IsOptional() @IsString() pobladosProximos?: string;
  @IsOptional() @IsIn(['punto', 'linea', 'poligono']) tipoGeorreferencia?: string;
  @IsOptional() @IsString() puntoReferenciaGps?: string;
  @IsOptional() @IsNumber() @Type(() => Number) latDecimal?: number;
  @IsOptional() @IsNumber() @Type(() => Number) lngDecimal?: number;
  @IsOptional() @IsString() latGMS?: string;
  @IsOptional() @IsString() lngGMS?: string;
  @IsOptional() @IsNumber() @Type(() => Number) altura?: number;
  @IsOptional() @IsNumber() @Type(() => Number) area?: number;
  @IsOptional() @IsString() utm?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => PuntoPoligonalDto) puntosPoligonal?: PuntoPoligonalDto[];
}
