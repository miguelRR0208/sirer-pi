import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DatosTecnicosOrmEntity } from './datos-tecnicos.orm-entity';
import { DatosTecnicosRepositoryPort } from '../../../domain/ports/datos-tecnicos.repository-port';
import { DatosTecnicos } from '../../../domain/entities/datos-tecnicos.entity';

@Injectable()
export class DatosTecnicosOrmAdapter implements DatosTecnicosRepositoryPort {
  constructor(
    @InjectRepository(DatosTecnicosOrmEntity)
    private readonly repo: Repository<DatosTecnicosOrmEntity>,
  ) {}

  async upsert(expedienteId: string, datos: DatosTecnicos): Promise<DatosTecnicos> {
    const existing = await this.repo.findOne({ where: { expedienteId } });
    const orm = this.repo.create({ ...datos, id: existing?.id ?? datos.id, expedienteId });
    const saved = await this.repo.save(orm);
    return Object.assign(new DatosTecnicos(), saved);
  }

  async findByExpedienteId(expedienteId: string): Promise<DatosTecnicos | null> {
    const found = await this.repo.findOne({ where: { expedienteId } });
    return found ? Object.assign(new DatosTecnicos(), found) : null;
  }
}
