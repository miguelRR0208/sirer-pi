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
    exp.fichaFisicaCargada = false;
    exp.fechaCreacion = new Date();
    exp.fechaUltimaModificacion = new Date();
    return exp;
  }

  validarEditable(exp: Expediente): void {
    if (exp.estado === 'Eliminado' || exp.estado === 'Completo') {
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
    if (exp.estado !== 'Borrador') throw new AccesoDenegadoException();
    if (rol === 'Investigador') {
      const esPropietario = exp.investigadorId === usuarioId;
      const esParticipante = (exp.investigadoresAsignados ?? []).includes(usuarioId);
      if (esPropietario || esParticipante) return;
    }
    if (rol === 'AutoridadIndigena') {
      const esPropietaria = exp.investigadorId === usuarioId;
      const esParticipante = (exp.autoridadesAsignadas ?? []).includes(usuarioId);
      if (esPropietaria || esParticipante) return;
    }
    throw new AccesoDenegadoException();
  }

  validarHistoriaOral(historia?: string, informantes?: Array<{ nombre: string }>): void {
    if (historia && historia.trim().length > 0) {
      if (!informantes || informantes.length === 0 || !informantes[0].nombre?.trim()) {
        throw new CamposObligatoriosException(['informantes[0].nombre']);
      }
    }
  }

  validarElementos(elementos: Array<{ tipo: string; forma: string }>): void {
    const tiposValidos = ['Natural', 'Natural transformado'];
    for (const el of elementos) {
      if (!el.tipo?.trim()) throw new CamposObligatoriosException(['tipo']);
      if (!tiposValidos.includes(el.tipo)) throw new CamposObligatoriosException(['tipo']);
    }
  }

  validarFotos(fotos: Array<{ mimeType: string }>): void {
    if (fotos.length > 20) {
      throw new HttpException({ mensaje: 'Máximo 20 fotografías permitidas' }, HttpStatus.UNPROCESSABLE_ENTITY);
    }
    const formatosValidos = ['image/jpeg', 'image/png', 'image/heic'];
    for (const f of fotos) {
      if (!formatosValidos.includes(f.mimeType)) {
        throw new HttpException({ mensaje: `Formato no soportado: ${f.mimeType}` }, HttpStatus.UNSUPPORTED_MEDIA_TYPE);
      }
    }
  }

  validarDatosTecnicos(input: { fechaLevantamiento: Date; horaInicio: string; horaFin: string; integrantesEquipo: string[] }): void {
    if (!input.fechaLevantamiento) throw new CamposObligatoriosException(['fechaLevantamiento']);
    if (!input.horaInicio) throw new CamposObligatoriosException(['horaInicio']);
    if (!input.horaFin) throw new CamposObligatoriosException(['horaFin']);
  }

  validarRolAval(rol: string): void {
    if (rol !== 'Investigador' && rol !== 'AutoridadIndigena') {
      throw new AccesoDenegadoException();
    }
  }
}
