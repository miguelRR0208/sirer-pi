import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArchivoMultimediaOrmEntity } from './archivo-multimedia.orm-entity';
import { MultimediaRepositoryPort } from '../../../domain/ports/multimedia.repository-port';
import { ArchivoMultimedia } from '../../../domain/entities/archivo-multimedia.entity';

@Injectable()
export class MultimediaOrmAdapter implements MultimediaRepositoryPort {
  constructor(
    @InjectRepository(ArchivoMultimediaOrmEntity)
    private readonly repo: Repository<ArchivoMultimediaOrmEntity>,
  ) {}

  async save(expedienteId: string, archivo: Partial<ArchivoMultimedia>): Promise<ArchivoMultimedia> {
    const orm = this.repo.create({ ...archivo, expedienteId } as any);
    const saved = await this.repo.save(orm) as unknown as ArchivoMultimediaOrmEntity;
    return this.toEntity(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  async findByExpedienteId(expedienteId: string): Promise<ArchivoMultimedia[]> {
    const rows = await this.repo.find({ where: { expedienteId } });
    return rows.map(r => this.toEntity(r));
  }

  async saveFichaPDF(expedienteId: string, archivo: ArchivoMultimedia): Promise<ArchivoMultimedia> {
    const existing = await this.repo.findOne({ where: { expedienteId, tipo: 'ficha_pdf' } });
    const orm = this.repo.create({
      id: existing?.id,
      ...archivo,
      expedienteId,
    } as any);
    const saved = await this.repo.save(orm) as unknown as ArchivoMultimediaOrmEntity;
    return this.toEntity(saved);
  }

  async findFichaByExpedienteId(expedienteId: string): Promise<ArchivoMultimedia | null> {
    const found = await this.repo.findOne({ where: { expedienteId, tipo: 'ficha_pdf' } });
    return found ? this.toEntity(found) : null;
  }

  private toEntity(orm: ArchivoMultimediaOrmEntity): ArchivoMultimedia {
    const a = new ArchivoMultimedia();
    a.id = orm.id;
    a.expedienteId = orm.expedienteId;
    a.tipo = orm.tipo;
    a.seccion = orm.seccion ?? null;
    a.nombre = orm.nombre;
    a.mimeType = orm.mimeType;
    a.tamanoBytes = Number(orm.tamanoBytes);
    a.contenido = orm.contenido;
    a.subidoPor = orm.subidoPor;
    a.fechaSubida = orm.fechaSubida;
    return a;
  }
}
