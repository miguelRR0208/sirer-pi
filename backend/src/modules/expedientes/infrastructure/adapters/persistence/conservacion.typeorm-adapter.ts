import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConservacionRiesgosOrmEntity } from './conservacion-riesgos.orm-entity';
import { ConservacionRepositoryPort } from '../../../domain/ports/conservacion.repository-port';
import { ConservacionRiesgos } from '../../../domain/entities/conservacion-riesgos.entity';

@Injectable()
export class ConservacionOrmAdapter implements ConservacionRepositoryPort {
  constructor(
    @InjectRepository(ConservacionRiesgosOrmEntity)
    private readonly repo: Repository<ConservacionRiesgosOrmEntity>,
  ) {}

  async upsert(expedienteId: string, conservacion: ConservacionRiesgos): Promise<ConservacionRiesgos> {
    const existing = await this.repo.findOne({ where: { expedienteId } });
    const orm = this.repo.create({ ...conservacion, id: existing?.id ?? conservacion.id, expedienteId });
    const saved = await this.repo.save(orm);
    return Object.assign(new ConservacionRiesgos(), saved);
  }

  async findByExpedienteId(expedienteId: string): Promise<ConservacionRiesgos | null> {
    const found = await this.repo.findOne({ where: { expedienteId } });
    return found ? Object.assign(new ConservacionRiesgos(), found) : null;
  }
}
