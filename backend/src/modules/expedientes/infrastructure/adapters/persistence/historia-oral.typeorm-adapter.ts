import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistoriaOralOrmEntity } from './historia-oral.orm-entity';
import { HistoriaOral, Informante, Ritual } from '../../../domain/entities/historia-oral.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class HistoriaOralAdapter {
  constructor(
    @InjectRepository(HistoriaOralOrmEntity)
    private readonly repo: Repository<HistoriaOralOrmEntity>,
  ) {}

  async findByExpedienteId(expedienteId: string): Promise<HistoriaOralOrmEntity | null> {
    return (await this.repo.findOne({ where: { expedienteId } })) ?? null;
  }

  async guardarHistoriaOral(
    expedienteId: string,
    historia: string | undefined,
    informantes: Informante[],
    rituales: Ritual[],
  ): Promise<void> {
    const existing = await this.repo.findOne({ where: { expedienteId } });
    await this.repo.save({
      id: existing?.id ?? uuidv4(),
      expedienteId,
      historiaRelatos: historia ?? null,
      informantes,
      rituales,
    });
  }
}
