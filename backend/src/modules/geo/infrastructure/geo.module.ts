import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UbicacionOrmEntity } from './adapters/persistence/ubicacion.orm-entity';
import { UbicacionOrmAdapter } from './adapters/persistence/ubicacion.typeorm-adapter';
import { GeoDomainService } from '../domain/geo.domain-service';
import { EditarUbicacionGeograficaUseCase } from '../application/use-cases/editar-ubicacion-geografica.use-case';
import { GeoController } from './adapters/http/geo.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UbicacionOrmEntity])],
  controllers: [GeoController],
  providers: [
    { provide: 'UbicacionRepositoryPort', useClass: UbicacionOrmAdapter },
    GeoDomainService,
    EditarUbicacionGeograficaUseCase,
  ],
})
export class GeoModule {}
