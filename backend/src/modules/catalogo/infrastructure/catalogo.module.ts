import { Module } from '@nestjs/common';
import { CatalogoController } from './adapters/http/catalogo.controller';
import { ExpedientesModule } from '../../expedientes/infrastructure/expedientes.module';

@Module({
  imports: [ExpedientesModule],
  controllers: [CatalogoController],
})
export class CatalogoModule {}
