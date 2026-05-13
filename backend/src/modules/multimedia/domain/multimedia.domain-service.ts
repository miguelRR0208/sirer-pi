import { Injectable } from '@nestjs/common';
import { ArchivoDemasiadoGrandeException, FormatoArchivoInvalidoException } from '../../../shared/exceptions/domain.exceptions';

const MAX_SIZE_BYTES = 524288000; // 500 MB
const MIMES_VALIDOS = ['image/jpeg', 'image/png', 'audio/mpeg', 'audio/wav', 'video/mp4'];
const MIMES_FICHA = ['application/pdf', 'image/jpeg', 'image/png'];

@Injectable()
export class MultimediaDomainService {
  validarArchivo(mime: string, size: number): void {
    if (!MIMES_VALIDOS.includes(mime)) {
      throw new FormatoArchivoInvalidoException(MIMES_VALIDOS);
    }
    if (size > MAX_SIZE_BYTES) {
      throw new ArchivoDemasiadoGrandeException('500 MB');
    }
  }

  validarFichaPDF(mime: string, size: number): void {
    if (!MIMES_FICHA.includes(mime)) {
      throw new FormatoArchivoInvalidoException(MIMES_FICHA);
    }
    if (size > MAX_SIZE_BYTES) {
      throw new ArchivoDemasiadoGrandeException('500 MB');
    }
  }
}
