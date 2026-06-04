import {
  Controller, Post, Get, Patch, Delete, Put,
  Body, Param, Query, UseGuards, Request, Inject,
} from '@nestjs/common';
import { IsArray, IsString } from 'class-validator';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { CrearExpedienteUseCase } from '../../../application/use-cases/crear-expediente.use-case';
import { EditarDatosGeneralesUseCase } from '../../../application/use-cases/editar-datos-generales.use-case';
import { EditarExpedienteUseCase } from '../../../application/use-cases/editar-expediente.use-case';
import { EliminarExpedienteUseCase } from '../../../application/use-cases/eliminar-expediente.use-case';
import { BuscarExpedientesUseCase } from '../../../application/use-cases/buscar-expedientes.use-case';
import { EditarHistoriaOralUseCase } from '../../../application/use-cases/editar-historia-oral.use-case';
import { EditarElementosFisicosUseCase } from '../../../application/use-cases/editar-elementos-fisicos.use-case';
import { EditarConservacionRiesgosUseCase } from '../../../application/use-cases/editar-conservacion-riesgos.use-case';
import { EditarDatosTecnicosUseCase } from '../../../application/use-cases/editar-datos-tecnicos.use-case';
import { EditarAvalComunitarioUseCase } from '../../../application/use-cases/editar-aval-comunitario.use-case';
import { CambiarEstadoExpedienteUseCase } from '../../../application/use-cases/cambiar-estado-expediente.use-case';
import { ObtenerSeccionesExpedienteUseCase } from '../../../application/use-cases/obtener-secciones-expediente.use-case';
import { PublicarExpedienteUseCase } from '../../../application/use-cases/publicar-expediente.use-case';
import { DespublicarExpedienteUseCase } from '../../../application/use-cases/despublicar-expediente.use-case';
import { CrearExpedienteDto } from '../../../application/dto/crear-expediente.dto';
import { EditarDatosGeneralesDto } from '../../../application/dto/editar-datos-generales.dto';
import { BusquedaExpedienteQueryDto } from '../../../application/dto/busqueda-expediente.dto';
import { EditarHistoriaOralDto } from '../../../application/dto/editar-historia-oral.dto';
import { EditarElementosFisicosDto } from '../../../application/dto/editar-elementos-fisicos.dto';
import { EditarConservacionDto } from '../../../application/dto/editar-conservacion.dto';
import { EditarDatosTecnicosDto } from '../../../application/dto/editar-datos-tecnicos.dto';
import { EditarAvalComunitarioDto } from '../../../application/dto/editar-aval-comunitario.dto';
import { SeccionExpediente } from '../../../domain/entities/expediente.entity';
import { UbicacionOrmAdapter } from '../persistence/ubicacion.typeorm-adapter';
import { ExpedienteOrmAdapter } from '../persistence/expediente.typeorm-adapter';
import { EditarUbicacionDto } from '../../../application/dto/editar-ubicacion.dto';
import { IsIn } from 'class-validator';
import { v4 as uuidv4 } from 'uuid';

class CambiarEstadoDto {
  @IsIn(['Borrador'])
  estado: string;
}

class RevertirBorradorDto {
  @IsIn(['Borrador'])
  estado: string;
}

class AsignarAutoridadesDto {
  @IsArray() @IsString({ each: true })
  autoridadesIds: string[];
}

@Controller('expedientes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExpedienteController {
  constructor(
    private readonly crearExpedienteUseCase: CrearExpedienteUseCase,
    private readonly editarDatosGeneralesUseCase: EditarDatosGeneralesUseCase,
    private readonly editarExpedienteUseCase: EditarExpedienteUseCase,
    private readonly eliminarExpedienteUseCase: EliminarExpedienteUseCase,
    private readonly buscarExpedientesUseCase: BuscarExpedientesUseCase,
    private readonly editarHistoriaOralUseCase: EditarHistoriaOralUseCase,
    private readonly editarElementosFisicosUseCase: EditarElementosFisicosUseCase,
    private readonly editarConservacionRiesgosUseCase: EditarConservacionRiesgosUseCase,
    private readonly editarDatosTecnicosUseCase: EditarDatosTecnicosUseCase,
    private readonly editarAvalComunitarioUseCase: EditarAvalComunitarioUseCase,
    private readonly cambiarEstadoExpedienteUseCase: CambiarEstadoExpedienteUseCase,
    private readonly obtenerSeccionesExpedienteUseCase: ObtenerSeccionesExpedienteUseCase,
    private readonly publicarExpedienteUseCase: PublicarExpedienteUseCase,
    private readonly despublicarExpedienteUseCase: DespublicarExpedienteUseCase,
    private readonly ubicacionAdapter: UbicacionOrmAdapter,
    private readonly expedienteAdapter: ExpedienteOrmAdapter,
  ) {}

  @Post()
  @Roles('Investigador', 'AutoridadIndigena')
  crearExpediente(@Body() dto: CrearExpedienteDto, @Request() req: any) {
    return this.crearExpedienteUseCase.execute({
      ...dto,
      investigadorId: req.user.id,
    });
  }

  @Get()
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  buscarExpedientes(@Query() query: BusquedaExpedienteQueryDto, @Request() req: any) {
    return this.buscarExpedientesUseCase.execute(query, req.user.id, req.user.rol);
  }

  @Get(':id')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  getExpediente(@Param('id') id: string, @Request() req: any) {
    return this.buscarExpedientesUseCase.getById(id, req.user.id, req.user.rol);
  }

  @Get(':id/secciones')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  obtenerSecciones(@Param('id') id: string) {
    return this.obtenerSeccionesExpedienteUseCase.execute(id);
  }

  @Patch(':id/datos-generales')
  @Roles('Investigador', 'AutoridadIndigena')
  editarDatosGenerales(
    @Param('id') id: string,
    @Body() dto: EditarDatosGeneralesDto,
    @Request() req: any,
  ) {
    return this.editarDatosGeneralesUseCase.execute(id, { ...dto, usuarioId: req.user.id });
  }

  @Patch(':id')
  @Roles('Investigador')
  editarExpediente(
    @Param('id') id: string,
    @Body() body: { seccion: SeccionExpediente; datos: any },
    @Request() req: any,
  ) {
    return this.editarExpedienteUseCase.execute(id, body.seccion, body.datos, req.user.id);
  }

  @Delete(':id')
  @Roles('Investigador', 'AutoridadIndigena')
  eliminarExpediente(@Param('id') id: string, @Request() req: any) {
    return this.eliminarExpedienteUseCase.execute(id, req.user.id, req.user.rol);
  }

  @Patch(':id/estado')
  @Roles('Administrador')
  cambiarEstado(
    @Param('id') id: string,
    @Body() dto: CambiarEstadoDto,
  ) {
    return this.cambiarEstadoExpedienteUseCase.execute(id, dto.estado);
  }

  @Patch(':id/revertir-borrador')
  @Roles('Investigador', 'AutoridadIndigena')
  async revertirBorrador(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    return this.cambiarEstadoExpedienteUseCase.executeRevertir(id, req.user.id, req.user.rol);
  }

  @Patch(':id/ubicacion')
  @Roles('Investigador', 'AutoridadIndigena')
  async editarUbicacion(
    @Param('id') id: string,
    @Body() dto: EditarUbicacionDto,
  ) {
    return this.ubicacionAdapter.upsert(id, { ...dto, id: uuidv4() });
  }

  @Patch(':id/historia-oral')
  @Roles('Investigador', 'AutoridadIndigena')
  editarHistoriaOral(
    @Param('id') id: string,
    @Body() dto: EditarHistoriaOralDto,
    @Request() req: any,
  ) {
    return this.editarHistoriaOralUseCase.execute(id, { ...dto, expedienteId: id });
  }

  @Put(':id/elementos-fisicos')
  @Roles('Investigador', 'AutoridadIndigena')
  editarElementosFisicos(
    @Param('id') id: string,
    @Body() dto: EditarElementosFisicosDto,
    @Request() req: any,
  ) {
    return this.editarElementosFisicosUseCase.execute(id, { ...dto, expedienteId: id });
  }

  @Patch(':id/conservacion')
  @Roles('Investigador', 'AutoridadIndigena')
  editarConservacion(
    @Param('id') id: string,
    @Body() dto: EditarConservacionDto,
    @Request() req: any,
  ) {
    return this.editarConservacionRiesgosUseCase.execute(id, { ...dto, expedienteId: id });
  }

  @Patch(':id/datos-tecnicos')
  @Roles('Investigador', 'AutoridadIndigena')
  editarDatosTecnicos(
    @Param('id') id: string,
    @Body() dto: EditarDatosTecnicosDto,
    @Request() req: any,
  ) {
    return this.editarDatosTecnicosUseCase.execute(id, { ...dto, expedienteId: id });
  }

  @Put(':id/aval-comunitario')
  @Roles('Investigador', 'AutoridadIndigena')
  editarAvalComunitario(
    @Param('id') id: string,
    @Body() dto: EditarAvalComunitarioDto,
    @Request() req: any,
  ) {
    return this.editarAvalComunitarioUseCase.execute(id, { ...dto, expedienteId: id, usuarioRol: req.user.rol });
  }

  @Patch(':id/autoridades')
  @Roles('Investigador')
  async asignarAutoridades(
    @Param('id') id: string,
    @Body() dto: AsignarAutoridadesDto,
  ) {
    await this.expedienteAdapter.asignarAutoridades(id, dto.autoridadesIds);
    return { expedienteId: id, autoridadesAsignadas: dto.autoridadesIds.length };
  }

  @Patch(':id/investigadores')
  @Roles('AutoridadIndigena')
  async asignarInvestigadores(
    @Param('id') id: string,
    @Body() dto: AsignarAutoridadesDto,
  ) {
    await this.expedienteAdapter.asignarInvestigadores(id, dto.autoridadesIds);
    return { expedienteId: id, investigadoresAsignados: dto.autoridadesIds.length };
  }

  @Post(':id/completar')
  @Roles('Investigador', 'AutoridadIndigena')
  async completarExpediente(@Param('id') id: string) {
    const habilitaCompleto = await this.expedienteAdapter.verificarCompletitud(id);
    if (habilitaCompleto) {
      await this.expedienteAdapter.cambiarEstado(id, 'Completo');
    }
    const exp = await this.expedienteAdapter.findById(id);
    return { estado: exp?.estado ?? 'Borrador' };
  }

  @Post(':id/publicar')
  @Roles('Investigador')
  publicarExpediente(@Param('id') id: string) {
    return this.publicarExpedienteUseCase.execute(id);
  }

  @Post(':id/despublicar')
  @Roles('Investigador')
  despublicarExpediente(@Param('id') id: string) {
    return this.despublicarExpedienteUseCase.execute(id);
  }
}
