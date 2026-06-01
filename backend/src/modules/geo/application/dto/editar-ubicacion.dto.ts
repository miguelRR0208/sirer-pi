import {
  IsString, IsOptional, IsNumber, IsIn, IsArray, ValidateNested, Min, Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TipoPropiedad, TipoGeorreferencia, PuntoPoligonal } from '../../domain/entities/ubicacion.entity';

const TIPOS_PROPIEDAD: TipoPropiedad[] = ['ejidal', 'comunal', 'privada', 'federal', 'otro'];
const TIPOS_GEO: TipoGeorreferencia[] = ['punto', 'linea', 'poligono'];

export class PuntoPoligonalDto implements PuntoPoligonal {
  @IsString() puntoReferencia: string;
  @IsString() utm: string;
  @IsOptional() @IsNumber() margenError?: number;
  @IsOptional() @IsNumber() altura?: number;
}

export class EditarUbicacionDto {
  @IsString() estado: string;
  @IsString() municipio: string;
  @IsString() localidad: string;
  @IsIn(TIPOS_PROPIEDAD) tipoPropiedad: TipoPropiedad;
  @IsOptional() @IsString() pobladosProximos?: string;
  @IsIn(TIPOS_GEO) tipoGeorreferencia: TipoGeorreferencia;
  @IsOptional() @IsNumber() @Min(-90) @Max(90) latDecimal?: number;
  @IsOptional() @IsNumber() @Min(-180) @Max(180) lngDecimal?: number;
  @IsOptional() @IsString() latGMS?: string;
  @IsOptional() @IsString() lngGMS?: string;
  @IsOptional() @IsNumber() altura?: number;
  @IsOptional() @IsNumber() area?: number;
  @IsOptional() @IsString() utm?: string;
  @IsOptional() @IsString() puntoReferenciaGps?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => PuntoPoligonalDto)
  puntosPoligonal?: PuntoPoligonalDto[];
  @IsOptional() @IsString() croquisBase64?: string;
}

export interface EditarUbicacionInput extends EditarUbicacionDto {
  expedienteId: string;
}

export interface EditarUbicacionOutput {
  expedienteId: string;
  coordenadasPunto?: { lat: number; lng: number };
  puntosPoligonal: PuntoPoligonal[];
}
