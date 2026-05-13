import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UsuarioOrmEntity } from '../../modules/usuarios/infrastructure/adapters/persistence/usuario.orm-entity';

@Injectable()
export class AdminSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly repo: Repository<UsuarioOrmEntity>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const existe = await this.repo.findOne({ where: { rol: 'Administrador' } });
    if (existe) return;

    const hash = await bcrypt.hash('Admin2025!', 12);
    const admin = this.repo.create({
      id: uuidv4(),
      username: 'admin',
      email: 'admin@sirer-pi.inah.gob.mx',
      passwordHash: hash,
      nombreCompleto: 'Administrador del Sistema',
      rol: 'Administrador',
      activo: true,
    });
    await this.repo.save(admin);
    this.logger.log('Usuario administrador inicial creado: admin / Admin2025!');
  }
}
