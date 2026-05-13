import { Module } from '@nestjs/common';
import { CatalogoController } from './adapters/http/catalogo.controller';

@Module({
  controllers: [CatalogoController],
})
export class CatalogoModule {}
