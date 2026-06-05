import {
  Controller, Post, Get, Patch, Delete,
  Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { CrearRutaUseCase } from '../../../application/use-cases/crear-ruta.use-case';
import { ListarRutasUseCase } from '../../../application/use-cases/listar-rutas.use-case';
import { ObtenerRutaUseCase } from '../../../application/use-cases/obtener-ruta.use-case';
import { ActualizarRutaUseCase } from '../../../application/use-cases/actualizar-ruta.use-case';
import { EliminarRutaUseCase } from '../../../application/use-cases/eliminar-ruta.use-case';
import { CrearRutaDto } from '../../../application/dto/crear-ruta.dto';
import { ActualizarRutaDto } from '../../../application/dto/actualizar-ruta.dto';

@Controller('rutas')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RutaController {
  constructor(
    private readonly crearRutaUseCase: CrearRutaUseCase,
    private readonly listarRutasUseCase: ListarRutasUseCase,
    private readonly obtenerRutaUseCase: ObtenerRutaUseCase,
    private readonly actualizarRutaUseCase: ActualizarRutaUseCase,
    private readonly eliminarRutaUseCase: EliminarRutaUseCase,
  ) {}

  @Post()
  @Roles('Investigador', 'AutoridadIndigena')
  crearRuta(@Body() dto: CrearRutaDto, @Request() req: any) {
    return this.crearRutaUseCase.execute({ ...dto, creadoPor: req.user.id });
  }

  @Get()
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  listarRutas(
    @Query('pagina') pagina = '1',
    @Query('limite') limite = '20',
  ) {
    return this.listarRutasUseCase.execute(+pagina, +limite);
  }

  @Get(':id')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  obtenerRuta(@Param('id') id: string, @Request() req: any) {
    return this.obtenerRutaUseCase.execute(id, req.user.id, req.user.rol);
  }

  @Patch(':id')
  @Roles('Investigador', 'AutoridadIndigena')
  actualizarRuta(@Param('id') id: string, @Body() dto: ActualizarRutaDto) {
    return this.actualizarRutaUseCase.execute(id, dto);
  }

  @Delete(':id')
  @Roles('Investigador', 'AutoridadIndigena')
  eliminarRuta(@Param('id') id: string) {
    return this.eliminarRutaUseCase.execute(id);
  }
}
