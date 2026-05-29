import { Injectable, Inject } from '@nestjs/common';
import { MultimediaRepositoryPort } from '../../domain/ports/multimedia.repository-port';
import { MultimediaDomainService } from '../../domain/multimedia.domain-service';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

export interface CargarMultimediaOutput {
  archivosGuardados: number;
  ids: string[];
}

@Injectable()
export class CargarArchivoMultimediaUseCase {
  constructor(
    @Inject('MultimediaRepositoryPort')
    private readonly multimediaRepo: MultimediaRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: any,
    private readonly domainService: MultimediaDomainService,
  ) {}

  async execute(
    expedienteId: string,
    archivos: Express.Multer.File[],
    usuarioId: string,
    seccion?: string,
  ): Promise<CargarMultimediaOutput> {
    const expediente = await this.expedienteRepo.findById(expedienteId);
    if (!expediente) throw new ExpedienteNoEncontradoException();

    const ids: string[] = [];
    for (const archivo of archivos) {
      this.domainService.validarArchivo(archivo.mimetype, archivo.size);
      const saved = await this.multimediaRepo.save(expedienteId, {
        nombre: archivo.originalname,
        mimeType: archivo.mimetype,
        tamanoBytes: archivo.size,
        contenido: archivo.buffer,
        tipo: archivo.mimetype.startsWith('image/') ? 'foto' : archivo.mimetype.startsWith('audio/') ? 'audio' : 'video',
        seccion: seccion ?? null,
        subidoPor: usuarioId,
      });
      ids.push(saved.id);
    }

    return { archivosGuardados: ids.length, ids };
  }
}
