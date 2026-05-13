import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { IniciarSesionUseCase } from '../../../application/use-cases/iniciar-sesion.use-case';
import { CerrarSesionUseCase } from '../../../application/use-cases/cerrar-sesion.use-case';
import { LoginDto } from '../../../application/dto/login.dto';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly iniciarSesionUseCase: IniciarSesionUseCase,
    private readonly cerrarSesionUseCase: CerrarSesionUseCase,
  ) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.iniciarSesionUseCase.execute(dto.username, dto.password);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Request() req) {
    const authHeader: string = req.headers.authorization || '';
    const token = authHeader.replace('Bearer ', '');
    await this.cerrarSesionUseCase.execute(token);
    return { mensaje: 'Sesión cerrada' };
  }
}
