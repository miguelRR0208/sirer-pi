import {
  Controller, Post, Get, Patch, Delete,
  Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { CrearExpedienteUseCase } from '../../../application/use-cases/crear-expediente.use-case';
import { EditarDatosGeneralesUseCase } from '../../../application/use-cases/editar-datos-generales.use-case';
import { EditarExpedienteUseCase } from '../../../application/use-cases/editar-expediente.use-case';
import { EliminarExpedienteUseCase } from '../../../application/use-cases/eliminar-expediente.use-case';
import { BuscarExpedientesUseCase } from '../../../application/use-cases/buscar-expedientes.use-case';
import { CrearExpedienteDto } from '../../../application/dto/crear-expediente.dto';
import { EditarDatosGeneralesDto } from '../../../application/dto/editar-datos-generales.dto';
import { BusquedaExpedienteQueryDto } from '../../../application/dto/busqueda-expediente.dto';
import { SeccionExpediente } from '../../../domain/entities/expediente.entity';

@Controller('expedientes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExpedienteController {
  constructor(
    private readonly crearExpedienteUseCase: CrearExpedienteUseCase,
    private readonly editarDatosGeneralesUseCase: EditarDatosGeneralesUseCase,
    private readonly editarExpedienteUseCase: EditarExpedienteUseCase,
    private readonly eliminarExpedienteUseCase: EliminarExpedienteUseCase,
    private readonly buscarExpedientesUseCase: BuscarExpedientesUseCase,
  ) {}

  @Post()
  @Roles('Investigador', 'Administrador')
  crearExpediente(@Body() dto: CrearExpedienteDto, @Request() req: any) {
    return this.crearExpedienteUseCase.execute({
      ...dto,
      investigadorId: req.user.sub,
    });
  }

  @Get()
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena', 'Ciudadano')
  buscarExpedientes(@Query() query: BusquedaExpedienteQueryDto, @Request() req: any) {
    return this.buscarExpedientesUseCase.execute(query, req.user.sub, req.user.rol);
  }

  @Get(':id')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena', 'Ciudadano')
  getExpediente(@Param('id') id: string, @Request() req: any) {
    return this.buscarExpedientesUseCase.getById(id, req.user.sub, req.user.rol);
  }

  @Patch(':id/datos-generales')
  @Roles('Investigador', 'Administrador')
  editarDatosGenerales(
    @Param('id') id: string,
    @Body() dto: EditarDatosGeneralesDto,
    @Request() req: any,
  ) {
    return this.editarDatosGeneralesUseCase.execute(id, { ...dto, usuarioId: req.user.sub });
  }

  @Patch(':id')
  @Roles('Investigador', 'Administrador')
  editarExpediente(
    @Param('id') id: string,
    @Body() body: { seccion: SeccionExpediente; datos: any },
    @Request() req: any,
  ) {
    return this.editarExpedienteUseCase.execute(id, body.seccion, body.datos, req.user.sub);
  }

  @Delete(':id')
  @Roles('Administrador', 'Investigador')
  eliminarExpediente(@Param('id') id: string, @Request() req: any) {
    return this.eliminarExpedienteUseCase.execute(id, req.user.sub, req.user.rol);
  }
}
