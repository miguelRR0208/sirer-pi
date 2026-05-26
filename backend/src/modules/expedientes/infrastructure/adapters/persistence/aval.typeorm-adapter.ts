import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AvalComunitarioOrmEntity } from './aval-comunitario.orm-entity';
import { AvalRepositoryPort } from '../../../domain/ports/aval.repository-port';
import { AvalComunitario } from '../../../domain/entities/aval-comunitario.entity';

@Injectable()
export class AvalOrmAdapter implements AvalRepositoryPort {
  constructor(
    @InjectRepository(AvalComunitarioOrmEntity)
    private readonly repo: Repository<AvalComunitarioOrmEntity>,
  ) {}

  async upsert(expedienteId: string, aval: AvalComunitario): Promise<AvalComunitario> {
    const existing = await this.repo.findOne({ where: { expedienteId } });
    const orm = this.repo.create({ ...aval, id: existing?.id ?? aval.id, expedienteId });
    const saved = await this.repo.save(orm);
    return Object.assign(new AvalComunitario(), saved);
  }

  async findByExpedienteId(expedienteId: string): Promise<AvalComunitario | null> {
    const found = await this.repo.findOne({ where: { expedienteId } });
    return found ? Object.assign(new AvalComunitario(), found) : null;
  }
}
