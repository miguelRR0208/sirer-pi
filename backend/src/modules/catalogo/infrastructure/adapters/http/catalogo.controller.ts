import { Controller, Get, Post, Query, Res, Inject, Param, NotFoundException, UseGuards, HttpCode } from '@nestjs/common';
import { Response } from 'express';
import * as ExcelJS from 'exceljs';
import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ExpedienteRepositoryPort } from '../../../../expedientes/domain/ports/expediente.repository-port';
import { ObtenerSeccionesExpedienteUseCase } from '../../../../expedientes/application/use-cases/obtener-secciones-expediente.use-case';
import { MultimediaRepositoryPort } from '../../../../multimedia/domain/ports/multimedia.repository-port';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';

class BusquedaPublicaDto {
  @IsOptional() @IsString() busqueda?: string;
  @IsOptional() @IsString() comunidad?: string;
  @IsOptional() @IsNumber() @Type(() => Number) pagina?: number;
  @IsOptional() @IsNumber() @Type(() => Number) limite?: number;
}

@Controller('catalogo')
export class CatalogoController {
  constructor(
    @Inject('ExpedienteRepositoryPort')
    private readonly expedienteRepo: ExpedienteRepositoryPort,
    private readonly obtenerSeccionesUseCase: ObtenerSeccionesExpedienteUseCase,
    @Inject('MultimediaRepositoryPort')
    private readonly multimediaRepo: MultimediaRepositoryPort,
  ) {}

  @Get()
  async consultarPortalPublico(@Query() query: BusquedaPublicaDto) {
    const pagina = Number(query.pagina) || 1;
    const limite = Number(query.limite) || 20;
    const { items, total } = await this.expedienteRepo.buscarPublicos({
      busqueda: query.busqueda,
      comunidad: query.comunidad,
      pagina,
      limite,
    });

    const registros = items.map((exp) => ({
      id: exp.id,
      folio: exp.folio,
      nombreLugar: exp.nombreLugar,
      comunidad: exp.comunidad,
      puebloOriginario: exp.puebloOriginario,
      tipoEspacio: exp.tipoEspacio,
      estado: exp.estado,
      fechaCreacion: exp.fechaCreacion,
    }));

    return { registros, total, pagina, limite };
  }

  @Get(':id')
  async obtenerRegistroPublico(@Param('id') id: string) {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente || !expediente.publicado || expediente.estado === 'Eliminado') {
      throw new NotFoundException('Registro no encontrado');
    }

    const secciones = await this.obtenerSeccionesUseCase.execute(id);
    const todosLosArchivos = await this.multimediaRepo.findByExpedienteId(id);
    const multimedia = todosLosArchivos
      .filter((a) => a.tipo !== 'ficha_pdf' && a.seccion !== 'ubicacion' && a.seccion !== 'croquis')
      .map((a) => ({ id: a.id, nombre: a.nombre, mimeType: a.mimeType, tipo: a.tipo, seccion: a.seccion ?? null, tamanoBytes: a.tamanoBytes }));

    return {
      id: expediente.id,
      folio: expediente.folio,
      nombreLugar: expediente.nombreLugar,
      alias: expediente.alias,
      comunidad: expediente.comunidad,
      puebloOriginario: expediente.puebloOriginario,
      nucleoAgrario: expediente.nucleoAgrario,
      tipoEspacio: expediente.tipoEspacio,
      tipoEspacioPersonalizado: expediente.tipoEspacioPersonalizado,
      estado: expediente.estado,
      fechaCreacion: expediente.fechaCreacion,
      fechaLevantamiento: expediente.fechaLevantamiento,
      comoSeLlega: expediente.comoSeLlega,
      historiaOral: secciones.historiaOral ? {
        historiaRelatos: secciones.historiaOral.historiaRelatos,
        informantes: secciones.historiaOral.informantes ?? [],
        rituales: secciones.historiaOral.rituales ?? [],
      } : null,
      elementos: secciones.elementos ?? [],
      conservacion: secciones.conservacion ? {
        danosHumanos: secciones.conservacion.danosHumanos,
        danosNaturales: secciones.conservacion.danosNaturales,
        riesgosHumanos: secciones.conservacion.riesgosHumanos,
        riesgosNaturales: secciones.conservacion.riesgosNaturales,
      } : null,
      datosTecnicos: secciones.datosTecnicos ? {
        fechaLevantamiento: secciones.datosTecnicos.fechaLevantamiento,
        horaInicio: secciones.datosTecnicos.horaInicio,
        horaFin: secciones.datosTecnicos.horaFin,
        numeroFotografias: secciones.datosTecnicos.numeroFotografias,
        numeroGrabaciones: secciones.datosTecnicos.numeroGrabaciones,
        duracionTotalGrabaciones: secciones.datosTecnicos.duracionTotalGrabaciones,
        integrantesEquipo: secciones.datosTecnicos.integrantesEquipo ?? [],
        comentariosFinales: secciones.datosTecnicos.comentariosFinales,
      } : null,
      multimedia,
      // Sección 2 (Ubicación) y Sección 8 (Aval/Ficha) NO se exponen
    };
  }

  @Get(':id/multimedia/:archivoId')
  async servirMultimediaPublico(
    @Param('id') id: string,
    @Param('archivoId') archivoId: string,
    @Res() res: Response,
  ) {
    const expediente = await this.expedienteRepo.findById(id);
    if (!expediente || !expediente.publicado || expediente.estado === 'Eliminado') {
      throw new NotFoundException('Registro no encontrado');
    }
    const archivos = await this.multimediaRepo.findByExpedienteId(id);
    const archivo = archivos.find((a) => a.id === archivoId && a.tipo !== 'ficha_pdf');
    if (!archivo) throw new NotFoundException('Archivo no encontrado');

    res.setHeader('Content-Type', archivo.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${archivo.nombre}"`);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(archivo.contenido);
  }

  @Post('generar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Administrador')
  @HttpCode(200)
  async generarCatalogo(@Query() query: { comunidad?: string }, @Res() res: Response) {
    const { items } = await this.expedienteRepo.buscarPublicos({
      comunidad: query.comunidad,
      pagina: 1,
      limite: 5000,
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SIRER-PI INAH';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Catálogo de Espacios Sagrados', {
      pageSetup: { fitToPage: true, fitToWidth: 1 },
    });

    sheet.columns = [
      { header: 'Folio', key: 'folio', width: 14 },
      { header: 'Nombre del Lugar', key: 'nombreLugar', width: 32 },
      { header: 'Pueblo Originario', key: 'puebloOriginario', width: 20 },
      { header: 'Comunidad', key: 'comunidad', width: 24 },
      { header: 'Tipo de Espacio', key: 'tipoEspacio', width: 22 },
      { header: 'Estado del Expediente', key: 'estado', width: 20 },
      { header: 'Fecha de Registro', key: 'fechaCreacion', width: 18 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8B1A1A' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 22;

    items.forEach((exp) => {
      sheet.addRow({
        folio: exp.folio,
        nombreLugar: exp.nombreLugar,
        puebloOriginario: exp.puebloOriginario,
        comunidad: exp.comunidad,
        tipoEspacio: exp.tipoEspacio ?? '',
        estado: exp.estado,
        fechaCreacion: exp.fechaCreacion
          ? new Date(exp.fechaCreacion).toLocaleDateString('es-MX')
          : '',
      });
    });

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.fill = rowNumber % 2 === 0
          ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } }
          : { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
      }
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        };
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="catalogo-sirer-pi-${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  }
}
