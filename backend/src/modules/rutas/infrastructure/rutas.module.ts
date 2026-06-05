import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RutaOrmEntity } from './adapters/persistence/ruta.orm-entity';
import { RutaOrmAdapter } from './adapters/persistence/ruta.typeorm-adapter';
import { RutaController } from './adapters/http/ruta.controller';
import { CrearRutaUseCase } from '../application/use-cases/crear-ruta.use-case';
import { ListarRutasUseCase } from '../application/use-cases/listar-rutas.use-case';
import { ObtenerRutaUseCase } from '../application/use-cases/obtener-ruta.use-case';
import { ActualizarRutaUseCase } from '../application/use-cases/actualizar-ruta.use-case';
import { EliminarRutaUseCase } from '../application/use-cases/eliminar-ruta.use-case';
import { ExpedientesModule } from '../../expedientes/infrastructure/expedientes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RutaOrmEntity]),
    ExpedientesModule,
  ],
  controllers: [RutaController],
  providers: [
    { provide: 'RutaRepositoryPort', useClass: RutaOrmAdapter },
    RutaOrmAdapter,
    CrearRutaUseCase,
    ListarRutasUseCase,
    ObtenerRutaUseCase,
    ActualizarRutaUseCase,
    EliminarRutaUseCase,
  ],
})
export class RutasModule {}
