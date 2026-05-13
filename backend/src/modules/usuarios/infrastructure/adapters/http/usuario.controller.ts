import { Controller, Post, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { CrearUsuarioUseCase } from '../../../application/use-cases/crear-usuario.use-case';
import { ModificarUsuarioUseCase } from '../../../application/use-cases/modificar-usuario.use-case';
import { DarDeBajaUsuarioUseCase } from '../../../application/use-cases/dar-de-baja-usuario.use-case';
import { CrearUsuarioDto } from '../../../application/dto/crear-usuario.dto';
import { ModificarUsuarioDto } from '../../../application/dto/modificar-usuario.dto';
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
  ) {}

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
}
