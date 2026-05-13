import { Controller, Get, Post, Query } from '@nestjs/common';
import { FuncionalidadNoDisponibleException } from '../../../../../shared/exceptions/domain.exceptions';

@Controller('catalogo')
export class CatalogoController {
  @Get()
  consultarPortalPublico(@Query() _query: any) {
    throw new FuncionalidadNoDisponibleException('CU-09');
  }

  @Post('generar')
  generarCatalogo() {
    throw new FuncionalidadNoDisponibleException('CU-20');
  }
}
