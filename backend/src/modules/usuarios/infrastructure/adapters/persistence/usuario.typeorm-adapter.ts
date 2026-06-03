import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioRepositoryPort } from '../../../domain/ports/usuario.repository-port';
import { Usuario } from '../../../domain/entities/usuario.entity';
import { UsuarioOrmEntity } from './usuario.orm-entity';

@Injectable()
export class UsuarioOrmAdapter implements UsuarioRepositoryPort {
  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly repo: Repository<UsuarioOrmEntity>,
  ) {}

  async findByUsername(username: string): Promise<Usuario | null> {
    const orm = await this.repo.findOne({ where: { username } });
    return orm ? this.toEntity(orm) : null;
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    const orm = await this.repo.findOne({ where: { email } });
    return orm ? this.toEntity(orm) : null;
  }

  async findById(id: string): Promise<Usuario | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? this.toEntity(orm) : null;
  }

  async save(usuario: Usuario): Promise<Usuario> {
    const orm = this.repo.create({ ...usuario } as any);
    const saved = await this.repo.save(orm) as unknown as UsuarioOrmEntity;
    return this.toEntity(saved);
  }

  async findAll(): Promise<Usuario[]> {
    const orms = await this.repo.find({ order: { creadoEn: 'DESC' } });
    return orms.map((o) => this.toEntity(o));
  }

  async findByRol(rol: string, busqueda?: string): Promise<Usuario[]> {
    const qb = this.repo.createQueryBuilder('u')
      .where('u.rol = :rol', { rol })
      .andWhere('u.activo = true');
    if (busqueda) {
      qb.andWhere('(u.nombre_completo ILIKE :q OR u.username ILIKE :q)', { q: `%${busqueda}%` });
    }
    const orms = await qb.getMany();
    return orms.map((o) => this.toEntity(o));
  }

  async findByRoles(roles: string[], busqueda?: string): Promise<Usuario[]> {
    const qb = this.repo.createQueryBuilder('u')
      .where('u.rol IN (:...roles)', { roles })
      .andWhere('u.activo = true');
    if (busqueda) {
      qb.andWhere('(u.nombre_completo ILIKE :q OR u.username ILIKE :q)', { q: `%${busqueda}%` });
    }
    const orms = await qb.getMany();
    return orms.map((o) => this.toEntity(o));
  }

  async darDeBaja(id: string, adminId: string): Promise<void> {
    await this.repo.update(id, {
      activo: false,
      bajaPor: adminId,
      fechaBaja: new Date(),
    });
  }

  async darDeAlta(id: string): Promise<void> {
    await this.repo.update(id, {
      activo: true,
      bajaPor: null,
      fechaBaja: null,
    });
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }

  private toEntity(orm: UsuarioOrmEntity): Usuario {
    const u = new Usuario();
    Object.assign(u, orm);
    return u;
  }
}
