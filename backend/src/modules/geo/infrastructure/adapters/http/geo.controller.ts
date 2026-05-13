import { Controller, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { EditarUbicacionGeograficaUseCase } from '../../../application/use-cases/editar-ubicacion-geografica.use-case';
import { EditarUbicacionDto } from '../../../application/dto/editar-ubicacion.dto';

@Controller('expedientes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class GeoController {
  constructor(
    private readonly editarUbicacionGeograficaUseCase: EditarUbicacionGeograficaUseCase,
  ) {}

  @Patch(':id/ubicacion')
  @Roles('Investigador', 'AutoridadIndigena')
  editarUbicacion(
    @Param('id') id: string,
    @Body() dto: EditarUbicacionDto,
    @Request() req: any,
  ) {
    return this.editarUbicacionGeograficaUseCase.execute(id, { ...dto, expedienteId: id });
  }
}
