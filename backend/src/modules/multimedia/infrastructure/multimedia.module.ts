import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArchivoMultimediaOrmEntity } from './adapters/persistence/archivo-multimedia.orm-entity';
import { MultimediaOrmAdapter } from './adapters/persistence/multimedia.typeorm-adapter';
import { MultimediaDomainService } from '../domain/multimedia.domain-service';
import { CargarArchivoMultimediaUseCase } from '../application/use-cases/cargar-archivo-multimedia.use-case';
import { CargarFichaPDFUseCase } from '../application/use-cases/cargar-ficha-pdf.use-case';
import { MultimediaController } from './adapters/http/multimedia.controller';
import { ExpedientesModule } from '../../expedientes/infrastructure/expedientes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArchivoMultimediaOrmEntity]),
    ExpedientesModule,
  ],
  controllers: [MultimediaController],
  providers: [
    { provide: 'MultimediaRepositoryPort', useClass: MultimediaOrmAdapter },
    MultimediaDomainService,
    CargarArchivoMultimediaUseCase,
    CargarFichaPDFUseCase,
  ],
  exports: [
    { provide: 'MultimediaRepositoryPort', useClass: MultimediaOrmAdapter },
  ],
})
export class MultimediaModule {}
