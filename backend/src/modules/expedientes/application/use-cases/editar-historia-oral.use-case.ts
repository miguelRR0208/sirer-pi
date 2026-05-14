import { Injectable, Inject } from '@nestjs/common';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { EditarHistoriaOralInput, EditarHistoriaOralOutput } from '../dto/editar-historia-oral.dto';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';
import { HistoriaOralAdapter } from '../../infrastructure/adapters/persistence/historia-oral.typeorm-adapter';

@Injectable()
export class EditarHistoriaOralUseCase {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    @Inject('MultimediaRepositoryPort')
    private readonly multimediaRepo: any,
    private readonly domainService: ExpedienteDomainService,
    private readonly historiaOralAdapter: HistoriaOralAdapter,
  ) {}

  async execute(id: string, input: EditarHistoriaOralInput): Promise<EditarHistoriaOralOutput> {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente) throw new ExpedienteNoEncontradoException();

    this.domainService.validarEditable(expediente);
    this.domainService.validarHistoriaOral(input.historiaRelatos, input.informantes);

    await this.historiaOralAdapter.guardarHistoriaOral(
      id,
      input.historiaRelatos,
      input.informantes ?? [],
      input.rituales ?? [],
    );

    let archivosGuardados = 0;
    if (input.archivosAudioVideo?.length) {
      for (const archivo of input.archivosAudioVideo) {
        await this.multimediaRepo.save(id, {
          nombre: archivo.nombre,
          mimeType: archivo.mimeType,
          tamanoBytes: archivo.tamanoBytes,
          contenido: Buffer.from(archivo.contenidoBase64, 'base64'),
          tipo: 'audio',
        });
        archivosGuardados++;
      }
    }

    return { expedienteId: id, archivosGuardados };
  }
}
