import { Injectable, Inject } from '@nestjs/common';
import { MultimediaRepositoryPort } from '../../domain/ports/multimedia.repository-port';
import { MultimediaDomainService } from '../../domain/multimedia.domain-service';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';
import { v4 as uuidv4 } from 'uuid';

export interface CargarFichaPDFOutput {
  expedienteId: string;
  fichaFisicaCargada: true;
  habilitaCompleto: boolean;
}

@Injectable()
export class CargarFichaPDFUseCase {
  constructor(
    @Inject('MultimediaRepositoryPort')
    private readonly multimediaRepo: MultimediaRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: any,
    private readonly domainService: MultimediaDomainService,
  ) {}

  async execute(
    expedienteId: string,
    archivo: Express.Multer.File,
    usuarioId: string,
  ): Promise<CargarFichaPDFOutput> {
    const expediente = await this.expedienteRepo.findById(expedienteId);
    if (!expediente) throw new ExpedienteNoEncontradoException();

    this.domainService.validarFichaPDF(archivo.mimetype, archivo.size);

    await this.multimediaRepo.saveFichaPDF(expedienteId, {
      id: uuidv4(),
      expedienteId,
      tipo: 'ficha_pdf',
      nombre: archivo.originalname,
      mimeType: archivo.mimetype,
      tamanoBytes: archivo.size,
      contenido: archivo.buffer,
      subidoPor: usuarioId,
      fechaSubida: new Date(),
    });

    await this.expedienteRepo.actualizarIndicadorFicha(expedienteId, true);
    const habilitaCompleto = await this.expedienteRepo.verificarCompletitud(expedienteId);

    if (habilitaCompleto) {
      await this.expedienteRepo.cambiarEstado(expedienteId, 'Completo');
    }

    return { expedienteId, fichaFisicaCargada: true, habilitaCompleto };
  }
}
