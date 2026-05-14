import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioController } from './adapters/http/usuario.controller';
import { UsuarioDomainService } from '../domain/usuario.domain-service';
import { CrearUsuarioUseCase } from '../application/use-cases/crear-usuario.use-case';
import { ModificarUsuarioUseCase } from '../application/use-cases/modificar-usuario.use-case';
import { DarDeBajaUsuarioUseCase } from '../application/use-cases/dar-de-baja-usuario.use-case';
import { DarDeAltaUsuarioUseCase } from '../application/use-cases/dar-de-alta-usuario.use-case';
import { EliminarUsuarioUseCase } from '../application/use-cases/eliminar-usuario.use-case';
import { UsuarioOrmEntity } from './adapters/persistence/usuario.orm-entity';
import { UsuarioOrmAdapter } from './adapters/persistence/usuario.typeorm-adapter';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity])],
  controllers: [UsuarioController],
  providers: [
    UsuarioDomainService,
    CrearUsuarioUseCase,
    ModificarUsuarioUseCase,
    DarDeBajaUsuarioUseCase,
    DarDeAltaUsuarioUseCase,
    EliminarUsuarioUseCase,
    { provide: 'UsuarioRepositoryPort', useClass: UsuarioOrmAdapter },
  ],
})
export class UsuariosModule {}
