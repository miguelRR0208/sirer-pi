import {
  Controller, Post, Get, Delete, Param, Query, UseGuards, Request, Inject,
  UseInterceptors, UploadedFile, UploadedFiles, Res, NotFoundException, HttpCode,
} from '@nestjs/common';
import { Response } from 'express';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { CargarArchivoMultimediaUseCase } from '../../../application/use-cases/cargar-archivo-multimedia.use-case';
import { CargarFichaPDFUseCase } from '../../../application/use-cases/cargar-ficha-pdf.use-case';
import { MultimediaRepositoryPort } from '../../../domain/ports/multimedia.repository-port';

@Controller('expedientes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MultimediaController {
  constructor(
    private readonly cargarArchivoMultimediaUseCase: CargarArchivoMultimediaUseCase,
    private readonly cargarFichaPDFUseCase: CargarFichaPDFUseCase,
    @Inject('MultimediaRepositoryPort')
    private readonly multimediaRepo: MultimediaRepositoryPort,
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: any,
  ) {}

  @Get(':id/multimedia')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  async listarMultimedia(@Param('id') id: string) {
    const archivos = await this.multimediaRepo.findByExpedienteId(id);
    return archivos.map((a) => ({
      id: a.id,
      nombre: a.nombre,
      mimeType: a.mimeType,
      tipo: a.tipo,
      seccion: a.seccion ?? null,
      tamanoBytes: a.tamanoBytes,
    }));
  }

  @Get(':id/multimedia/:archivoId')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  async servirArchivo(
    @Param('id') expedienteId: string,
    @Param('archivoId') archivoId: string,
    @Res() res: Response,
  ) {
    const archivo = await this.multimediaRepo.findOneWithContent(archivoId);
    if (!archivo || archivo.expedienteId !== expedienteId || archivo.tipo === 'ficha_pdf') {
      throw new NotFoundException('Archivo no encontrado');
    }
    res.setHeader('Content-Type', archivo.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${archivo.nombre}"`);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.end(archivo.contenido);
  }

  @Post(':id/multimedia')
  @Roles('Investigador', 'AutoridadIndigena')
  @UseInterceptors(FilesInterceptor('archivos', 20, { limits: { fileSize: 550 * 1024 * 1024 } }))
  cargarArchivos(
    @Param('id') id: string,
    @UploadedFiles() archivos: Express.Multer.File[],
    @Request() req: any,
    @Query('seccion') seccion?: string,
  ) {
    return this.cargarArchivoMultimediaUseCase.execute(id, archivos ?? [], req.user.id, seccion);
  }

  @Get(':id/ficha-pdf')
  @Roles('Investigador', 'Administrador', 'AutoridadIndigena')
  async servirFichaPDF(@Param('id') id: string, @Res() res: Response) {
    const ficha = await this.multimediaRepo.findFichaByExpedienteId(id);
    if (!ficha) throw new NotFoundException('Ficha PDF no encontrada');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${ficha.nombre}"`);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.end(ficha.contenido);
  }

  @Delete(':id/multimedia/:archivoId')
  @HttpCode(204)
  @Roles('Investigador', 'AutoridadIndigena')
  async eliminarArchivo(@Param('id') expedienteId: string, @Param('archivoId') archivoId: string) {
    const archivo = await this.multimediaRepo.findOneWithContent(archivoId);
    if (!archivo || archivo.expedienteId !== expedienteId) {
      throw new NotFoundException('Archivo no encontrado');
    }
    await this.multimediaRepo.delete(archivoId);
  }

  @Delete(':id/ficha-pdf')
  @HttpCode(204)
  @Roles('Investigador', 'AutoridadIndigena')
  async eliminarFichaPDF(@Param('id') expedienteId: string) {
    const ficha = await this.multimediaRepo.findFichaByExpedienteId(expedienteId);
    if (!ficha) throw new NotFoundException('Ficha PDF no encontrada');
    await this.multimediaRepo.delete(ficha.id);
    await this.expedienteRepo.actualizarIndicadorFicha(expedienteId, false);
    const exp = await this.expedienteRepo.findById(expedienteId);
    if (exp && exp.estado === 'Completo') {
      await this.expedienteRepo.cambiarEstado(expedienteId, 'Borrador');
    }
  }

  @Post(':id/ficha-pdf')
  @Roles('Investigador', 'AutoridadIndigena')
  @UseInterceptors(FileInterceptor('ficha', { limits: { fileSize: 55 * 1024 * 1024 } }))
  cargarFichaPDF(
    @Param('id') id: string,
    @UploadedFile() archivo: Express.Multer.File,
    @Request() req: any,
  ) {
    return this.cargarFichaPDFUseCase.execute(id, archivo, req.user.id);
  }
}
