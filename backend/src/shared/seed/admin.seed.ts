import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UsuarioOrmEntity } from '../../modules/usuarios/infrastructure/adapters/persistence/usuario.orm-entity';

const USUARIOS_SEED = [
  { username: 'admin', email: 'admin@sirer-pi.inah.gob.mx', nombreCompleto: 'Administrador del Sistema', rol: 'Administrador', password: 'Admin2025!' },
  { username: 'investigador', email: 'investigador@sirer-pi.inah.gob.mx', nombreCompleto: 'Investigador INAH', rol: 'Investigador', password: 'investigador2025!' },
  { username: 'autoridad', email: 'autoridad@sirer-pi.inah.gob.mx', nombreCompleto: 'Autoridad Indígena', rol: 'AutoridadIndigena', password: 'autoridad2025!' },
];

@Injectable()
export class AdminSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    @InjectRepository(UsuarioOrmEntity)
    private readonly repo: Repository<UsuarioOrmEntity>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    for (const u of USUARIOS_SEED) {
      const existe = await this.repo.findOne({ where: { username: u.username } });
      if (existe) continue;
      const hash = await bcrypt.hash(u.password, 12);
      await this.repo.save(this.repo.create({ id: uuidv4(), username: u.username, email: u.email, passwordHash: hash, nombreCompleto: u.nombreCompleto, rol: u.rol as any, activo: true }));
      this.logger.log(`Usuario seed creado: ${u.username} / ${u.password}`);
    }
  }
}
