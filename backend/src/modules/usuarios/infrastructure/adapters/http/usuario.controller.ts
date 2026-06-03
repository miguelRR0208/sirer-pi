import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request, Inject, NotFoundException } from '@nestjs/common';
import { CrearUsuarioUseCase } from '../../../application/use-cases/crear-usuario.use-case';
import { ModificarUsuarioUseCase } from '../../../application/use-cases/modificar-usuario.use-case';
import { DarDeBajaUsuarioUseCase } from '../../../application/use-cases/dar-de-baja-usuario.use-case';
import { DarDeAltaUsuarioUseCase } from '../../../application/use-cases/dar-de-alta-usuario.use-case';
import { EliminarUsuarioUseCase } from '../../../application/use-cases/eliminar-usuario.use-case';
import { CrearUsuarioDto } from '../../../application/dto/crear-usuario.dto';
import { ModificarUsuarioDto } from '../../../application/dto/modificar-usuario.dto';
import { UsuarioRepositoryPort } from '../../../domain/ports/usuario.repository-port';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';

@Controller('usuarios')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsuarioController {
  constructor(
    private readonly crearUsuarioUseCase: CrearUsuarioUseCase,
    private readonly modificarUsuarioUseCase: ModificarUsuarioUseCase,
    private readonly darDeBajaUsuarioUseCase: DarDeBajaUsuarioUseCase,
    private readonly darDeAltaUsuarioUseCase: DarDeAltaUsuarioUseCase,
    private readonly eliminarUsuarioUseCase: EliminarUsuarioUseCase,
    @Inject('UsuarioRepositoryPort') private readonly usuarioRepo: UsuarioRepositoryPort,
  ) {}

  @Get()
  @Roles('Administrador')
  async listarUsuarios() {
    const usuarios = await this.usuarioRepo.findAll();
    return { resultados: usuarios, total: usuarios.length };
  }

  @Get('buscar-autoridades')
  @Roles('Investigador', 'AutoridadIndigena')
  async buscarAutoridadesIndigenas(@Query('q') q?: string) {
    const usuarios = await this.usuarioRepo.findByRol('AutoridadIndigena', q);
    return { resultados: usuarios.map((u) => ({ id: u.id, nombreCompleto: u.nombreCompleto, username: u.username, comunidad: u.comunidad, rol: u.rol })) };
  }

  @Get('buscar-investigadores')
  @Roles('Investigador', 'AutoridadIndigena')
  async buscarInvestigadores(@Query('q') q?: string) {
    const usuarios = await this.usuarioRepo.findByRol('Investigador', q);
    return { resultados: usuarios.map((u) => ({ id: u.id, nombreCompleto: u.nombreCompleto, username: u.username, comunidad: u.comunidad, rol: u.rol })) };
  }

  @Get('buscar-participantes')
  @Roles('Investigador', 'AutoridadIndigena')
  async buscarParticipantes(@Query('q') q?: string) {
    const usuarios = await this.usuarioRepo.findByRoles(['Investigador', 'AutoridadIndigena'], q);
    return { resultados: usuarios.map((u) => ({ id: u.id, nombreCompleto: u.nombreCompleto, username: u.username, comunidad: u.comunidad, rol: u.rol })) };
  }

  @Get('por-ids')
  @Roles('Investigador', 'AutoridadIndigena', 'Administrador')
  async obtenerPorIds(@Query('ids') ids: string) {
    const idList = (ids ?? '').split(',').filter(Boolean);
    const resultados: any[] = [];
    for (const id of idList) {
      const u = await this.usuarioRepo.findById(id);
      if (u) resultados.push({ id: u.id, nombreCompleto: u.nombreCompleto, username: u.username, comunidad: u.comunidad, rol: u.rol });
    }
    return { resultados };
  }

  @Get('perfil')
  @Roles('Administrador', 'Investigador', 'AutoridadIndigena')
  async obtenerPerfil(@Request() req) {
    const usuario = await this.usuarioRepo.findById(req.user.id);
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  @Get(':id')
  @Roles('Administrador')
  async obtenerUsuario(@Param('id') id: string) {
    const usuario = await this.usuarioRepo.findById(id);
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  @Post()
  @Roles('Administrador')
  async crearUsuario(@Body() dto: CrearUsuarioDto) {
    return this.crearUsuarioUseCase.execute(dto);
  }

  @Patch(':id')
  @Roles('Administrador')
  async modificarUsuario(@Param('id') id: string, @Body() dto: ModificarUsuarioDto, @Request() req) {
    return this.modificarUsuarioUseCase.execute(id, dto, req.user.id);
  }

  @Patch(':id/baja')
  @Roles('Administrador')
  async darDeBaja(@Param('id') id: string, @Request() req) {
    return this.darDeBajaUsuarioUseCase.execute(id, req.user.id);
  }

  @Patch(':id/alta')
  @Roles('Administrador')
  async darDeAlta(@Param('id') id: string) {
    return this.darDeAltaUsuarioUseCase.execute(id);
  }

  @Delete(':id')
  @Roles('Administrador')
  async eliminarUsuario(@Param('id') id: string) {
    return this.eliminarUsuarioUseCase.execute(id);
  }
}
