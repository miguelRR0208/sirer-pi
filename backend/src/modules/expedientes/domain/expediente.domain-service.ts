import { Injectable } from '@nestjs/common';
import { Expediente } from './entities/expediente.entity';
import { CrearExpedienteInput } from '../application/dto/crear-expediente.dto';
import { EditarDatosGeneralesInput } from '../application/dto/editar-datos-generales.dto';
import {
  CamposObligatoriosException,
  ExpedienteNoEditableException,
} from '../../../shared/exceptions/domain.exceptions';
import { HttpException, HttpStatus } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

class AccesoDenegadoException extends HttpException {
  constructor() {
    super({ mensaje: 'Acceso denegado a este expediente' }, HttpStatus.FORBIDDEN);
  }
}

@Injectable()
export class ExpedienteDomainService {
  validarCamposBase(puebloOriginario: string, comunidad: string, nombreLugar: string): void {
    const faltantes: string[] = [];
    if (!puebloOriginario?.trim()) faltantes.push('puebloOriginario');
    if (!comunidad?.trim()) faltantes.push('comunidad');
    if (!nombreLugar?.trim()) faltantes.push('nombreLugar');
    if (faltantes.length > 0) {
      throw new CamposObligatoriosException(faltantes);
    }
  }

  crearEntidad(input: CrearExpedienteInput): Expediente {
    const exp = new Expediente();
    exp.id = uuidv4();
    exp.folio = `SIRER-${Date.now()}`;
    exp.puebloOriginario = input.puebloOriginario;
    exp.comunidad = input.comunidad;
    exp.nombreLugar = input.nombreLugar;
    exp.nucleoAgrario = null;
    exp.numeroLevantamiento = null;
    exp.fechaLevantamiento = null;
    exp.tipoEspacio = null;
    exp.tipoEspacioPersonalizado = null;
    exp.alias = null;
    exp.comoSeLlega = null;
    exp.estado = 'Borrador';
    exp.investigadorId = input.investigadorId;
    exp.bajaPor = null;
    exp.fechaBaja = null;
    exp.fechaCreacion = new Date();
    exp.fechaUltimaModificacion = new Date();
    return exp;
  }

  validarEditable(exp: Expediente): void {
    if (exp.estado === 'Completo' || exp.estado === 'Eliminado') {
      throw new ExpedienteNoEditableException();
    }
  }

  aplicarDatosGenerales(exp: Expediente, input: EditarDatosGeneralesInput): Expediente {
    if (input.puebloOriginario !== undefined) exp.puebloOriginario = input.puebloOriginario;
    if (input.nucleoAgrario !== undefined) exp.nucleoAgrario = input.nucleoAgrario;
    if (input.comunidad !== undefined) exp.comunidad = input.comunidad;
    if (input.numeroLevantamiento !== undefined) exp.numeroLevantamiento = input.numeroLevantamiento;
    if (input.fechaLevantamiento !== undefined) exp.fechaLevantamiento = input.fechaLevantamiento;
    if (input.tipoEspacio !== undefined) exp.tipoEspacio = input.tipoEspacio;
    if (input.tipoEspacioPersonalizado !== undefined) exp.tipoEspacioPersonalizado = input.tipoEspacioPersonalizado;
    if (input.nombreLugar !== undefined) exp.nombreLugar = input.nombreLugar;
    if (input.alias !== undefined) exp.alias = input.alias;
    if (input.comoSeLlega !== undefined) exp.comoSeLlega = input.comoSeLlega;
    exp.fechaUltimaModificacion = new Date();
    return exp;
  }

  validarCamposObligatorios(seccion: string, datos: any): void {
    if (!datos) {
      throw new CamposObligatoriosException();
    }
  }

  validarPermisoBaja(exp: Expediente, usuarioId: string, rol: string): void {
    if (rol === 'Administrador') return;
    if (rol === 'Investigador' && exp.estado === 'Borrador' && exp.investigadorId === usuarioId) return;
    throw new AccesoDenegadoException();
  }
}
