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
    @Param('id') id: string,
    @UploadedFiles() archivos: Express.Multer.File[],
    @Request() req: any,
  ) {
    return this.cargarArchivoMultimediaUseCase.execute(id, archivos ?? [], req.user.id);
  }

  @Post(':id/ficha-pdf')
  @Roles('Investigador', 'AutoridadIndigena')
  @UseInterceptors(FileInterceptor('ficha'))
  cargarFichaPDF(
    @Param('id') id: string,
    @UploadedFile() archivo: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.cargarFichaPDFUseCase.execute(id, archivo, req.user.id);
  }
}
