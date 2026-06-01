import { Injectable } from '@nestjs/common';
import { Ubicacion } from './entities/ubicacion.entity';
import { EditarUbicacionInput } from '../application/dto/editar-ubicacion.dto';
import { CoordenadasInvalidasException } from '../../../shared/exceptions/domain.exceptions';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class GeoDomainService {
  validarCoordenadas(lat?: number, lng?: number, utm?: string): void {
    if (lat !== undefined && (lat < -90 || lat > 90)) {
      throw new CoordenadasInvalidasException();
    }
    if (lng !== undefined && (lng < -180 || lng > 180)) {
      throw new CoordenadasInvalidasException();
    }
  }

  construirUbicacion(input: EditarUbicacionInput): Ubicacion {
    const u = new Ubicacion();
    u.id = uuidv4();
    u.expedienteId = input.expedienteId;
    u.estado = input.estado;
    u.municipio = input.municipio;
    u.localidad = input.localidad;
    u.tipoPropiedad = input.tipoPropiedad;
    u.pobladosProximos = input.pobladosProximos ?? null;
    u.tipoGeorreferencia = input.tipoGeorreferencia;
    u.latDecimal = input.latDecimal ?? null;
    u.lngDecimal = input.lngDecimal ?? null;
    u.latGMS = input.latGMS ?? null;
    u.lngGMS = input.lngGMS ?? null;
    u.altura = input.altura ?? null;
    u.area = input.area ?? null;
    u.utm = input.utm ?? null;
    u.puntoReferenciaGps = input.puntoReferenciaGps ?? null;
    u.puntosPoligonal = input.puntosPoligonal ?? [];
    u.croquis = null;
    u.fechaActualizacion = new Date();
    return u;
  }
}
