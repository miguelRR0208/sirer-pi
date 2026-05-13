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

  async findById(id: string): Promise<Usuario | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? this.toEntity(orm) : null;
  }

  private toEntity(orm: UsuarioOrmEntity): Usuario {
    const u = new Usuario();
    Object.assign(u, orm);
    return u;
  }
}
