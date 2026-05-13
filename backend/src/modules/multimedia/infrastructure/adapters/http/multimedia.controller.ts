import {
  Controller, Post, Delete, Param, UseGuards, Request,
  UseInterceptors, UploadedFile, UploadedFiles,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { CargarArchivoMultimediaUseCase } from '../../../application/use-cases/cargar-archivo-multimedia.use-case';
import { CargarFichaPDFUseCase } from '../../../application/use-cases/cargar-ficha-pdf.use-case';
import { FuncionalidadNoDisponibleException } from '../../../../../shared/exceptions/domain.exceptions';

@Controller('expedientes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MultimediaController {
  constructor(
    private readonly cargarArchivoMultimediaUseCase: CargarArchivoMultimediaUseCase,
    private readonly cargarFichaPDFUseCase: CargarFichaPDFUseCase,
  ) {}

  @Post(':id/multimedia')
  @Roles('Investigador', 'AutoridadIndigena')
  @UseInterceptors(FilesInterceptor('archivos'))
  cargarArchivos(
    @Param('id') _id: string,
    @UploadedFiles() _archivos: Express.Multer.File[],
    @Request() _req: any,
  ) {
    throw new FuncionalidadNoDisponibleException('CU-18');
  }

  @Post(':id/ficha-pdf')
  @Roles('Investigador', 'AutoridadIndigena')
  @UseInterceptors(FileInterceptor('ficha'))
  cargarFichaPDF(
    @Param('id') id: string,
    @UploadedFile() archivo: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.cargarFichaPDFUseCase.execute(id, archivo, req.user.sub);
  }
}
