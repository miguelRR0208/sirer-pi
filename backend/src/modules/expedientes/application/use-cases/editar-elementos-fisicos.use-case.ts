import { Injectable, Inject } from '@nestjs/common';
import { ElementoRepositoryPort } from '../../domain/ports/elemento.repository-port';
import { ExpedienteRepositoryPort } from '../../domain/ports/expediente.repository-port';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { ElementoFisico } from '../../domain/entities/elemento-fisico.entity';
import { EditarElementosFisicosInput, EditarElementosFisicosOutput } from '../dto/editar-elementos-fisicos.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EditarElementosFisicosUseCase {
  constructor(
    @Inject('ElementoRepositoryPort')
    private readonly elementoRepo: ElementoRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly domainService: ExpedienteDomainService,
  ) {}

  async execute(expedienteId: string, input: EditarElementosFisicosInput): Promise<EditarElementosFisicosOutput> {
    this.domainService.validarElementos(input.elementos);

    const entidades: ElementoFisico[] = input.elementos.map(dto => {
      const el = new ElementoFisico();
      el.id = uuidv4();
      el.expedienteId = expedienteId;
      el.tipo = dto.tipo;
      el.forma = dto.forma;
      el.ancestroDeidad = dto.ancestroDeidad ?? (dto as any).ancestrosBiblioteca ?? null;
      el.usoLugar = dto.usoLugar ?? (dto as any).descripcionUso ?? null;
      el.caracteristicas = dto.caracteristicas ?? null;
      el.elementosLugar = dto.elementosLugar ?? null;
      el.largoM = dto.largoM ?? null;
      el.anchoM = dto.anchoM ?? null;
      el.altoM = dto.altoM ?? null;
      el.perimetroM = dto.perimetroM ?? null;
      return el;
    });

    const guardados = await this.elementoRepo.replaceAll(expedienteId, entidades);
    await this.expedienteRepo.actualizarDescripcionConformacion(
      expedienteId,
      input.descripcionLugar ?? null,
    );
    return { expedienteId, elementosGuardados: guardados.length };
  }
}
