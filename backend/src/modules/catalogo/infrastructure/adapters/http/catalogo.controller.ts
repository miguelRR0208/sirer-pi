import { Controller, Get, Post, Query, Res, Inject, Param, Body, NotFoundException, UseGuards, HttpCode } from '@nestjs/common';
import { Response } from 'express';
import * as ExcelJS from 'exceljs';
import * as AdmZip from 'adm-zip';
import { IsOptional, IsString, IsNumber, IsArray, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { ExpedienteRepositoryPort } from '../../../../expedientes/domain/ports/expediente.repository-port';
import { ObtenerSeccionesExpedienteUseCase } from '../../../../expedientes/application/use-cases/obtener-secciones-expediente.use-case';
import { MultimediaRepositoryPort } from '../../../../multimedia/domain/ports/multimedia.repository-port';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';

class ExportarCatalogoDto {
  @IsArray() @IsString({ each: true }) secciones: string[];
  @IsBoolean() incluirArchivos: boolean;
}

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
    const archivo = await this.multimediaRepo.findOneWithContent(archivoId);
    if (!archivo || archivo.expedienteId !== id || archivo.tipo === 'ficha_pdf') {
      throw new NotFoundException('Archivo no encontrado');
    }

    res.setHeader('Content-Type', archivo.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${archivo.nombre}"`);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(archivo.contenido);
  }

  @Post('exportar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Investigador')
  @HttpCode(200)
  async exportarCatalogo(@Body() dto: ExportarCatalogoDto, @Res() res: Response) {
    const { items } = await this.expedienteRepo.buscar({ estado: 'Completo', pagina: 1, limite: 5000 }, { rol: 'Administrador', usuarioId: '' });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SIRER-PI';
    workbook.created = new Date();
    const sheet = workbook.addWorksheet('Catálogo SIRER-PI');

    const cols: ExcelJS.Column[] = [
      { header: 'Folio', key: 'folio', width: 14 } as any,
      { header: 'Nombre del Lugar', key: 'nombreLugar', width: 32 } as any,
      { header: 'Pueblo Originario', key: 'puebloOriginario', width: 24 } as any,
      { header: 'Comunidad', key: 'comunidad', width: 24 } as any,
      { header: 'Tipo de Espacio', key: 'tipoEspacio', width: 22 } as any,
      { header: 'Estado', key: 'estado', width: 14 } as any,
    ];

    if (dto.secciones.includes('datosGenerales')) {
      cols.push({ header: 'Núcleo Agrario', key: 'nucleoAgrario', width: 20 } as any);
      cols.push({ header: 'No. Levantamiento', key: 'numeroLevantamiento', width: 18 } as any);
      cols.push({ header: 'Fecha Levantamiento', key: 'fechaLevantamiento', width: 18 } as any);
      cols.push({ header: 'Alias', key: 'alias', width: 20 } as any);
      cols.push({ header: 'Cómo se llega', key: 'comoSeLlega', width: 36 } as any);
    }

    sheet.columns = cols;

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8B1A1A' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 22;

    for (const exp of items) {
      let seccData: any = {};
      if (dto.secciones.some((s) => ['ubicacion', 'historiaOral', 'elementos', 'conservacion', 'datosTecnicos'].includes(s))) {
        try { seccData = await this.obtenerSeccionesUseCase.execute(exp.id); } catch { seccData = {}; }
      }
      const row: Record<string, any> = {
        folio: exp.folio,
        nombreLugar: exp.nombreLugar,
        puebloOriginario: exp.puebloOriginario,
        comunidad: exp.comunidad,
        tipoEspacio: exp.tipoEspacio ?? '',
        estado: exp.estado,
      };
      if (dto.secciones.includes('datosGenerales')) {
        row.nucleoAgrario = exp.nucleoAgrario ?? '';
        row.numeroLevantamiento = exp.numeroLevantamiento ?? '';
        row.fechaLevantamiento = exp.fechaLevantamiento ? new Date(exp.fechaLevantamiento).toLocaleDateString('es-MX') : '';
        row.alias = exp.alias ?? '';
        row.comoSeLlega = exp.comoSeLlega ?? '';
      }
      sheet.addRow(row);
    }

    sheet.eachRow((row, rowNum) => {
      if (rowNum > 1) {
        row.fill = rowNum % 2 === 0
          ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } }
          : { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
      }
    });

    if (!dto.incluirArchivos) {
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="catalogo-sirer-pi.xlsx"`);
      await workbook.xlsx.write(res);
      res.end();
      return;
    }

    const excelBuffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const zip = new AdmZip();
    zip.addFile('catalogo-sirer-pi.xlsx', excelBuffer);

    for (const exp of items) {
      const archivos = await this.multimediaRepo.findByExpedienteId(exp.id);
      for (const a of archivos) {
        if (a.tipo === 'ficha_pdf') continue;
        const archivoConContenido = await this.multimediaRepo.findOneWithContent(a.id);
        if (archivoConContenido?.contenido) {
          const nombreCarpeta = `${exp.folio}-${exp.nombreLugar.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30)}`;
          zip.addFile(`archivos/${nombreCarpeta}/${a.nombre}`, archivoConContenido.contenido as Buffer);
        }
      }
    }

    const zipBuffer = zip.toBuffer();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="catalogo-sirer-pi.zip"`);
    res.setHeader('Content-Length', zipBuffer.length);
    res.end(zipBuffer);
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
