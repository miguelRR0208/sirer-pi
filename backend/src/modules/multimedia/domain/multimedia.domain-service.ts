import { Injectable } from '@nestjs/common';
import { ArchivoDemasiadoGrandeException, FormatoArchivoInvalidoException } from '../../../shared/exceptions/domain.exceptions';

const MAX_IMAGEN_BYTES = 10 * 1024 * 1024;   // 10 MB
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;   // 100 MB
const MAX_AUDIO_BYTES = 500 * 1024 * 1024;   // 500 MB
const MAX_FICHA_BYTES = 50 * 1024 * 1024;    // 50 MB
const MIMES_IMAGEN = ['image/jpeg', 'image/png'];
const MIMES_AUDIO = [
  'audio/mpeg',       // .mp3
  'audio/wav',        // .wav
  'audio/mp4',        // .m4a (en Chrome/Safari)
  'audio/x-m4a',      // .m4a (en Firefox)
  'audio/aac',        // .aac
  'audio/ogg',        // .ogg
  'audio/webm',       // .webm audio
  'audio/flac',       // .flac
  'audio/x-wav',      // .wav alternativo
];
const MIMES_VIDEO = [
  'video/mp4',              // .mp4
  'video/webm',             // .webm
  'video/ogg',              // .ogv
  'video/quicktime',        // .mov
  'video/x-msvideo',        // .avi
  'video/mpeg',             // .mpeg/.mpg (algunos sistemas Windows)
  'video/x-matroska',       // .mkv
  'video/3gpp',             // .3gp
  'video/x-ms-wmv',         // .wmv
  'application/mp4',        // .mp4 en algunos navegadores
];
const MIMES_VALIDOS = [...MIMES_IMAGEN, ...MIMES_AUDIO, ...MIMES_VIDEO];
const MIMES_FICHA = ['application/pdf', 'image/jpeg', 'image/png'];

@Injectable()
export class MultimediaDomainService {
  validarArchivo(mime: string, size: number): void {
    if (!MIMES_VALIDOS.includes(mime)) {
      throw new FormatoArchivoInvalidoException(MIMES_VALIDOS);
    }
    if (MIMES_IMAGEN.includes(mime) && size > MAX_IMAGEN_BYTES) {
      throw new ArchivoDemasiadoGrandeException('10 MB por imagen');
    }
    if (MIMES_VIDEO.includes(mime) && size > MAX_VIDEO_BYTES) {
      throw new ArchivoDemasiadoGrandeException('100 MB por video');
    }
    if (MIMES_AUDIO.includes(mime) && size > MAX_AUDIO_BYTES) {
      throw new ArchivoDemasiadoGrandeException('500 MB por audio');
    }
  }

  validarFichaPDF(mime: string, size: number): void {
    if (!MIMES_FICHA.includes(mime)) {
      throw new FormatoArchivoInvalidoException(MIMES_FICHA);
    }
    if (size > MAX_FICHA_BYTES) {
      throw new ArchivoDemasiadoGrandeException('50 MB');
    }
  }
}
