import { Module } from '@nestjs/common';
import { CatalogoController } from './adapters/http/catalogo.controller';
import { ExpedientesModule } from '../../expedientes/infrastructure/expedientes.module';
import { MultimediaModule } from '../../multimedia/infrastructure/multimedia.module';

@Module({
  imports: [ExpedientesModule, MultimediaModule],
  controllers: [CatalogoController],
})
export class CatalogoModule {}
