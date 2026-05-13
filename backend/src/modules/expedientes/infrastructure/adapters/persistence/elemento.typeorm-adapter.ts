import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ElementoFisicoOrmEntity } from './elemento-fisico.orm-entity';
import { ElementoRepositoryPort } from '../../../domain/ports/elemento.repository-port';
import { ElementoFisico } from '../../../domain/entities/elemento-fisico.entity';

@Injectable()
export class ElementoOrmAdapter implements ElementoRepositoryPort {
  constructor(
    @InjectRepository(ElementoFisicoOrmEntity)
    private readonly repo: Repository<ElementoFisicoOrmEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async findByExpedienteId(expedienteId: string): Promise<ElementoFisico[]> {
    const rows = await this.repo.find({ where: { expedienteId } });
    return rows.map(r => this.toEntity(r));
  }

  async replaceAll(expedienteId: string, elementos: ElementoFisico[]): Promise<ElementoFisico[]> {
    return await this.dataSource.transaction(async manager => {
      await manager.delete(ElementoFisicoOrmEntity, { expedienteId });
      const orms = elementos.map(el => manager.create(ElementoFisicoOrmEntity, el as any));
      const saved = await manager.save(ElementoFisicoOrmEntity, orms);
      return saved.map(r => this.toEntity(r));
    });
  }

  private toEntity(orm: ElementoFisicoOrmEntity): ElementoFisico {
    const el = new ElementoFisico();
    Object.assign(el, orm);
    if (el.largoM !== null) el.largoM = Number(el.largoM);
    if (el.anchoM !== null) el.anchoM = Number(el.anchoM);
    if (el.altoM !== null) el.altoM = Number(el.altoM);
    if (el.perimetroM !== null) el.perimetroM = Number(el.perimetroM);
    return el;
  }
}
