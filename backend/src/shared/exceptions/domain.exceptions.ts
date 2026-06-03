import { HttpException, HttpStatus } from '@nestjs/common';

export class CamposObligatoriosException extends HttpException {
  constructor(campos?: string[]) {
    super(
      { mensaje: 'Campos obligatorios faltantes', campos },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class CredencialesInvalidasException extends HttpException {
  constructor() {
    super({ mensaje: 'Credenciales incorrectas' }, HttpStatus.UNAUTHORIZED);
  }
}

export class UsuarioInactivoException extends HttpException {
  constructor() {
    super({ mensaje: 'El usuario está inactivo' }, HttpStatus.FORBIDDEN);
  }
}

export class UsuarioDuplicadoException extends HttpException {
  constructor() {
    super({ message: 'El nombre de usuario ya existe. Elige un nombre diferente.', code: 'USERNAME_DUPLICADO', mensaje: 'El usuario ya existe' }, HttpStatus.CONFLICT);
  }
}

export class EmailDuplicadoException extends HttpException {
  constructor() {
    super({ message: 'El correo electrónico ya está en uso. Usa uno diferente.', code: 'EMAIL_DUPLICADO', mensaje: 'El correo ya está en uso' }, HttpStatus.CONFLICT);
  }
}

export class UsuarioNoEncontradoException extends HttpException {
  constructor() {
    super({ mensaje: 'Usuario no encontrado' }, HttpStatus.NOT_FOUND);
  }
}

export class UsuarioYaInactivoException extends HttpException {
  constructor() {
    super({ mensaje: 'El usuario ya está inactivo' }, HttpStatus.CONFLICT);
  }
}

export class UsuarioYaActivoException extends HttpException {
  constructor() {
    super({ mensaje: 'El usuario ya está activo' }, HttpStatus.CONFLICT);
  }
}

export class ExpedienteNoEncontradoException extends HttpException {
  constructor() {
    super({ mensaje: 'Expediente no encontrado' }, HttpStatus.NOT_FOUND);
  }
}

export class ExpedienteNoEditableException extends HttpException {
  constructor() {
    super(
      { mensaje: 'El expediente no puede editarse en su estado actual' },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class CoordenadasInvalidasException extends HttpException {
  constructor() {
    super({ mensaje: 'Formato de coordenadas inválido' }, HttpStatus.UNPROCESSABLE_ENTITY);
  }
}

export class ArchivoDemasiadoGrandeException extends HttpException {
  constructor(limite: string) {
    super(
      { mensaje: `El archivo supera el límite permitido (${limite})` },
      HttpStatus.PAYLOAD_TOO_LARGE,
    );
  }
}

export class FormatoArchivoInvalidoException extends HttpException {
  constructor(formatos: string[]) {
    super(
      { mensaje: `Formato inválido. Permitidos: ${formatos.join(', ')}` },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class DatabaseException extends HttpException {
  constructor() {
    super({ mensaje: 'Error de conexión con la base de datos' }, HttpStatus.SERVICE_UNAVAILABLE);
  }
}

export class FuncionalidadNoDisponibleException extends HttpException {
  constructor(cu: string) {
    super(
      { mensaje: `${cu} no está disponible en esta iteración. Se implementará en el siguiente sprint.` },
      HttpStatus.NOT_IMPLEMENTED,
    );
  }
}
