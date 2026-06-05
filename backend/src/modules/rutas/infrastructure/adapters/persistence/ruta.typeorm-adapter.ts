import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RutaOrmEntity } from './ruta.orm-entity';
import { RutaRepositoryPort } from '../../../domain/ports/ruta.repository-port';
import { Ruta } from '../../../domain/entities/ruta.entity';

@Injectable()
export class RutaOrmAdapter implements RutaRepositoryPort {
  constructor(
    @InjectRepository(RutaOrmEntity)
    private readonly repo: Repository<RutaOrmEntity>,
  ) {}

  async save(ruta: Ruta): Promise<Ruta> {
    const orm = this.repo.create(ruta as any);
    const guardado = await this.repo.save(orm);
    return this.toEntity(guardado);
  }

  async findById(id: string): Promise<Ruta | null> {
    const found = await this.repo.findOne({ where: { id } });
    return found ? this.toEntity(found) : null;
  }

  async buscar(pagina: number, limite: number): Promise<{ items: Ruta[]; total: number }> {
    const [rows, total] = await this.repo.findAndCount({
      order: { creadoEn: 'DESC' },
      skip: (pagina - 1) * limite,
      take: limite,
    });
    return { items: rows.map((r) => this.toEntity(r)), total };
  }

  async update(id: string, datos: Partial<Pick<Ruta, 'nombre' | 'origen' | 'destino' | 'expedienteIds'>>): Promise<Ruta | null> {
    await this.repo.update(id, datos as any);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }

  private toEntity(orm: RutaOrmEntity): Ruta {
    const ruta = new Ruta();
    ruta.id = orm.id;
    ruta.nombre = orm.nombre;
    ruta.origen = orm.origen;
    ruta.destino = orm.destino;
    ruta.expedienteIds = orm.expedienteIds ?? [];
    ruta.creadoPor = orm.creadoPor;
    ruta.creadoEn = orm.creadoEn;
    ruta.modificadoEn = orm.modificadoEn;
    return ruta;
  }
}
