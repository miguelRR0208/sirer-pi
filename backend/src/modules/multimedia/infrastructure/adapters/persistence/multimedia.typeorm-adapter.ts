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

  /** Lista metadatos SIN contenido binario — consulta liviana. */
  async findByExpedienteId(expedienteId: string): Promise<Omit<ArchivoMultimedia, 'contenido'>[]> {
    const rows = await this.repo
      .createQueryBuilder('a')
      .select([
        'a.id', 'a.expedienteId', 'a.tipo', 'a.seccion',
        'a.nombre', 'a.mimeType', 'a.tamanoBytes', 'a.subidoPor', 'a.fechaSubida',
      ])
      .where('a.expedienteId = :expedienteId', { expedienteId })
      .getMany();
    return rows.map((r) => this.toMeta(r));
  }

  /** Carga UN archivo completo con su contenido binario para servir al cliente. */
  async findOneWithContent(id: string): Promise<ArchivoMultimedia | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? this.toEntity(found) : null;
  }

  async saveFichaPDF(expedienteId: string, archivo: ArchivoMultimedia): Promise<ArchivoMultimedia> {
    const existing = await this.repo
      .createQueryBuilder('a')
      .select(['a.id'])
      .where('a.expedienteId = :expedienteId AND a.tipo = :tipo', { expedienteId, tipo: 'ficha_pdf' })
      .getOne();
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

  private toMeta(orm: ArchivoMultimediaOrmEntity): Omit<ArchivoMultimedia, 'contenido'> {
    const a = new ArchivoMultimedia();
    a.id = orm.id;
    a.expedienteId = orm.expedienteId;
    a.tipo = orm.tipo;
    a.seccion = orm.seccion ?? null;
    a.nombre = orm.nombre;
    a.mimeType = orm.mimeType;
    a.tamanoBytes = Number(orm.tamanoBytes);
    a.subidoPor = orm.subidoPor;
    a.fechaSubida = orm.fechaSubida;
    return a;
  }

  private toEntity(orm: ArchivoMultimediaOrmEntity): ArchivoMultimedia {
    const a = this.toMeta(orm) as ArchivoMultimedia;
    a.contenido = orm.contenido;
    return a;
  }
}
