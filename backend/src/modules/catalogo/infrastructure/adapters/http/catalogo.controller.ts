import {
  Controller, Get, Post, Query, Res, Inject, Param,
  Body, NotFoundException, UseGuards, HttpCode, Request, StreamableFile,
} from '@nestjs/common';
import { Response } from 'express';
import * as ExcelJS from 'exceljs';
import * as AdmZip from 'adm-zip';
import {
  IsOptional, IsString, IsNumber, IsArray, IsBoolean,
  IsNotEmpty, ArrayNotEmpty, IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExpedienteRepositoryPort } from '../../../../expedientes/domain/ports/expediente.repository-port';
import { ObtenerSeccionesExpedienteUseCase } from '../../../../expedientes/application/use-cases/obtener-secciones-expediente.use-case';
import { MultimediaRepositoryPort } from '../../../../multimedia/domain/ports/multimedia.repository-port';
import { JwtAuthGuard } from '../../../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../../shared/guards/roles.guard';
import { Roles } from '../../../../../shared/decorators/roles.decorator';

const SECCIONES_VALIDAS = [
  'datosGenerales', 'ubicacion', 'historiaOral',
  'elementos', 'conservacion', 'datosTecnicos',
] as const;

class ExportarCatalogoDto {
  @IsString()
  @IsNotEmpty()
  expedienteId: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @IsIn([...SECCIONES_VALIDAS], { each: true })
  secciones: string[];

  @IsBoolean()
  incluirArchivos: boolean;
}

class BusquedaPublicaDto {
  @IsOptional() @IsString() busqueda?: string;
  @IsOptional() @IsString() comunidad?: string;
  @IsOptional() @IsNumber() @Type(() => Number) pagina?: number;
  @IsOptional() @IsNumber() @Type(() => Number) limite?: number;
}

/** Elimina caracteres no ASCII del nombre para usarlo como nombre de archivo. */
function sanitizarNombreArchivo(folio: string, nombreLugar: string): string {
  return `${folio}_${nombreLugar.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40)}`;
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

  // ─── Portal público ────────────────────────────────────────────────────────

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

  // ─── Exportar (usuario autenticado) ───────────────────────────────────────

  @Get('mis-expedientes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Investigador', 'AutoridadIndigena')
  async misExpedientes(@Request() req: any) {
    const { items } = await this.expedienteRepo.buscar(
      { pagina: 1, limite: 1000 },
      { rol: req.user.rol, usuarioId: req.user.id },
    );
    return items.map((exp) => ({
      id: exp.id,
      folio: exp.folio,
      nombreLugar: exp.nombreLugar,
      comunidad: exp.comunidad,
      puebloOriginario: exp.puebloOriginario,
      estado: exp.estado,
      fechaCreacion: exp.fechaCreacion,
    }));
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
      .filter((a) => a.tipo !== 'ficha_pdf' && a.seccion !== 'ubicacion' && a.seccion !== 'croquis' && a.seccion !== 'croquis_referencial')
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
    if (
      !archivo ||
      archivo.expedienteId !== id ||
      archivo.tipo === 'ficha_pdf' ||
      archivo.seccion === 'croquis' ||
      archivo.seccion === 'croquis_referencial' ||
      archivo.seccion === 'ubicacion'
    ) {
      throw new NotFoundException('Archivo no encontrado');
    }

    res.setHeader('Content-Type', archivo.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${archivo.nombre}"`);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(archivo.contenido);
  }

  @Post('exportar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Investigador', 'AutoridadIndigena')
  @HttpCode(200)
  async exportarCatalogo(
    @Body() dto: ExportarCatalogoDto,
    @Request() req: any,
  ): Promise<StreamableFile> {
    const exp = await this.expedienteRepo.findByIdConPermiso(dto.expedienteId, req.user.id, req.user.rol);
    if (!exp) throw new NotFoundException('Expediente no encontrado o sin permiso de acceso');

    const seccData = await this.obtenerSeccionesUseCase.execute(exp.id);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SIRER-PI';
    workbook.created = new Date();

    const styleHeader = (row: ExcelJS.Row) => {
      row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      (row as any).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8B1A1A' } };
      row.alignment = { vertical: 'middle', horizontal: 'center' };
      row.height = 22;
    };

    const addKV = (sheet: ExcelJS.Worksheet, campo: string, valor: string | number) => {
      sheet.addRow({ campo, valor });
    };

    // ── Sección 1: Datos Generales ──────────────────────────────────────────
    if (dto.secciones.includes('datosGenerales')) {
      const sheet = workbook.addWorksheet('1. Datos Generales');
      sheet.columns = [
        { header: 'Campo', key: 'campo', width: 36 } as any,
        { header: 'Valor', key: 'valor', width: 60 } as any,
      ];
      styleHeader(sheet.getRow(1));
      addKV(sheet, 'Folio', exp.folio);
      addKV(sheet, 'Nombre del Lugar', exp.nombreLugar);
      addKV(sheet, 'Alias', exp.alias ?? '');
      addKV(sheet, 'Pueblo Originario', exp.puebloOriginario);
      addKV(sheet, 'Comunidad', exp.comunidad);
      addKV(sheet, 'Núcleo Agrario', exp.nucleoAgrario ?? '');
      addKV(sheet, 'Número de Levantamiento', exp.numeroLevantamiento ?? '');
      addKV(sheet, 'Fecha de Levantamiento', exp.fechaLevantamiento ? new Date(exp.fechaLevantamiento).toLocaleDateString('es-MX') : '');
      addKV(sheet, 'Tipo de Espacio', exp.tipoEspacio ?? '');
      addKV(sheet, 'Tipo de Espacio (personalizado)', exp.tipoEspacioPersonalizado ?? '');
      addKV(sheet, 'Cómo se llega', exp.comoSeLlega ?? '');
      addKV(sheet, 'Estado del expediente', exp.estado);
      addKV(sheet, 'Publicado en portal', exp.publicado ? 'Sí' : 'No');
      addKV(sheet, 'Ficha PDF cargada', exp.fichaFisicaCargada ? 'Sí' : 'No');
      addKV(sheet, 'Fecha de creación', exp.fechaCreacion ? new Date(exp.fechaCreacion).toLocaleDateString('es-MX') : '');
      addKV(sheet, 'Última modificación', exp.fechaUltimaModificacion ? new Date(exp.fechaUltimaModificacion).toLocaleDateString('es-MX') : '');
    }

    // ── Sección 2: Ubicación Geográfica ─────────────────────────────────────
    if (dto.secciones.includes('ubicacion') && seccData.ubicacion) {
      const ub = seccData.ubicacion as any;
      const sheet = workbook.addWorksheet('2. Ubicación Geográfica');
      sheet.columns = [
        { header: 'Campo', key: 'campo', width: 36 } as any,
        { header: 'Valor', key: 'valor', width: 60 } as any,
      ];
      styleHeader(sheet.getRow(1));
      addKV(sheet, 'Estado / Entidad Federativa', ub.estado ?? '');
      addKV(sheet, 'Municipio', ub.municipio ?? '');
      addKV(sheet, 'Localidad', ub.localidad ?? '');
      addKV(sheet, 'Tipo de Propiedad', ub.tipoPropiedad ?? '');
      addKV(sheet, 'Poblados Próximos', ub.pobladosProximos ?? '');
      addKV(sheet, 'Tipo de Georreferencia', ub.tipoGeorreferencia ?? '');
      addKV(sheet, 'Latitud (decimal)', ub.latDecimal?.toString() ?? '');
      addKV(sheet, 'Longitud (decimal)', ub.lngDecimal?.toString() ?? '');
      addKV(sheet, 'Latitud (GMS)', ub.latGMS ?? '');
      addKV(sheet, 'Longitud (GMS)', ub.lngGMS ?? '');
      addKV(sheet, 'Altura (msnm)', ub.altura?.toString() ?? '');
      addKV(sheet, 'Área (m²)', ub.area?.toString() ?? '');
      addKV(sheet, 'UTM', ub.utm ?? '');
      addKV(sheet, 'Punto de referencia GPS', ub.puntoReferenciaGps ?? '');

      const puntos: any[] = ub.puntosPoligonal ?? [];
      if (puntos.length > 0) {
        sheet.addRow({});
        const hdr = sheet.addRow({ campo: 'PUNTOS POLIGONALES', valor: '' });
        (hdr as any).font = { bold: true };
        sheet.addRow({ campo: 'Punto de referencia', valor: 'UTM | Margen error | Altura' });
        puntos.forEach((p, i) =>
          sheet.addRow({ campo: `Punto ${i + 1}: ${p.puntoReferencia}`, valor: `${p.utm ?? ''} | ${p.margenError ?? ''} | ${p.altura ?? ''}` }),
        );
      }
    }

    // ── Sección 3: Historia Oral ─────────────────────────────────────────────
    if (dto.secciones.includes('historiaOral') && seccData.historiaOral) {
      const h = seccData.historiaOral as any;
      const sheet = workbook.addWorksheet('3. Historia Oral');
      sheet.columns = [
        { header: 'Campo', key: 'campo', width: 36 } as any,
        { header: 'Valor', key: 'valor', width: 80 } as any,
      ];
      styleHeader(sheet.getRow(1));
      addKV(sheet, 'Historia y Relatos', h.historiaRelatos ?? '');

      const informantes: any[] = h.informantes ?? [];
      if (informantes.length > 0) {
        sheet.addRow({});
        const hdr = sheet.addRow({ campo: 'INFORMANTES', valor: '' });
        (hdr as any).font = { bold: true };
        sheet.addRow({ campo: 'Nombre', valor: 'Procedencia | Cargo / Rol' });
        informantes.forEach((inf) =>
          sheet.addRow({ campo: inf.nombre ?? '', valor: `${inf.procedencia ?? ''} | ${inf.cargoRol ?? ''}` }),
        );
      }

      const rituales: any[] = h.rituales ?? [];
      if (rituales.length > 0) {
        sheet.addRow({});
        const hdr = sheet.addRow({ campo: 'RITUALES Y CEREMONIAS', valor: '' });
        (hdr as any).font = { bold: true };
        sheet.addRow({ campo: 'Tipo — Nombre', valor: 'Temporalidad | Descripción' });
        rituales.forEach((r) => {
          const tipoLabel = r.tipo + (r.tipoPersonalizado ? ` (${r.tipoPersonalizado})` : '');
          sheet.addRow({ campo: `${tipoLabel} — ${r.nombre ?? ''}`, valor: `${r.temporalidad ?? ''} | ${r.descripcion ?? ''}` });
        });
      }
    }

    // ── Sección 4: Elementos Físicos ─────────────────────────────────────────
    if (dto.secciones.includes('elementos')) {
      const elementos: any[] = seccData.elementos ?? [];
      const sheet = workbook.addWorksheet('4. Elementos Físicos');
      sheet.columns = [
        { header: 'Tipo', key: 'tipo', width: 20 } as any,
        { header: 'Forma', key: 'forma', width: 24 } as any,
        { header: 'Ancestro / Deidad', key: 'ancestroDeidad', width: 26 } as any,
        { header: 'Uso del Lugar', key: 'usoLugar', width: 32 } as any,
        { header: 'Características', key: 'caracteristicas', width: 40 } as any,
        { header: 'Elementos del Lugar', key: 'elementosLugar', width: 40 } as any,
        { header: 'Largo (m)', key: 'largoM', width: 12 } as any,
        { header: 'Ancho (m)', key: 'anchoM', width: 12 } as any,
        { header: 'Alto (m)', key: 'altoM', width: 12 } as any,
        { header: 'Perímetro (m)', key: 'perimetroM', width: 14 } as any,
      ];
      styleHeader(sheet.getRow(1));
      elementos.forEach((el) =>
        sheet.addRow({
          tipo: el.tipo ?? '',
          forma: el.forma ?? '',
          ancestroDeidad: el.ancestroDeidad ?? '',
          usoLugar: el.usoLugar ?? '',
          caracteristicas: el.caracteristicas ?? '',
          elementosLugar: el.elementosLugar ?? '',
          largoM: el.largoM ?? '',
          anchoM: el.anchoM ?? '',
          altoM: el.altoM ?? '',
          perimetroM: el.perimetroM ?? '',
        }),
      );
    }

    // ── Sección 6: Conservación y Riesgos ────────────────────────────────────
    if (dto.secciones.includes('conservacion') && seccData.conservacion) {
      const c = seccData.conservacion as any;
      const sheet = workbook.addWorksheet('6. Conservación y Riesgos');
      sheet.columns = [
        { header: 'Campo', key: 'campo', width: 36 } as any,
        { header: 'Descripción', key: 'valor', width: 80 } as any,
      ];
      styleHeader(sheet.getRow(1));
      addKV(sheet, 'Daños por causas humanas', c.danosHumanos ?? '');
      addKV(sheet, 'Daños por causas naturales', c.danosNaturales ?? '');
      addKV(sheet, 'Riesgos por causas humanas', c.riesgosHumanos ?? '');
      addKV(sheet, 'Riesgos por causas naturales', c.riesgosNaturales ?? '');
    }

    // ── Sección 7: Datos Técnicos ─────────────────────────────────────────────
    if (dto.secciones.includes('datosTecnicos') && seccData.datosTecnicos) {
      const dt = seccData.datosTecnicos as any;
      const sheet = workbook.addWorksheet('7. Datos Técnicos');
      sheet.columns = [
        { header: 'Campo', key: 'campo', width: 40 } as any,
        { header: 'Valor', key: 'valor', width: 60 } as any,
      ];
      styleHeader(sheet.getRow(1));
      addKV(sheet, 'Fecha del Levantamiento', dt.fechaLevantamiento ? new Date(dt.fechaLevantamiento).toLocaleDateString('es-MX') : '');
      addKV(sheet, 'Hora de Inicio', dt.horaInicio ?? '');
      addKV(sheet, 'Hora de Fin', dt.horaFin ?? '');
      addKV(sheet, 'Número de Fotografías', dt.numeroFotografias?.toString() ?? '');
      addKV(sheet, 'Fotografías: Archivo desde (nombre)', dt.fotoArchivoDesde ?? '');
      addKV(sheet, 'Fotografías: Archivo hasta (nombre)', dt.fotoArchivoHasta ?? '');
      addKV(sheet, 'Número de Grabaciones', dt.numeroGrabaciones?.toString() ?? '');
      addKV(sheet, 'Grabaciones: Archivo desde (nombre)', dt.grabacionArchivoDesde ?? '');
      addKV(sheet, 'Grabaciones: Archivo hasta (nombre)', dt.grabacionArchivoHasta ?? '');
      addKV(sheet, 'Duración Total de Grabaciones', dt.duracionTotalGrabaciones ?? '');
      addKV(sheet, 'Número de Georreferencias', dt.numeroGeorreferencias?.toString() ?? '');
      addKV(sheet, 'Georreferencias: Archivo desde (nombre)', dt.geoArchivoDesde ?? '');
      addKV(sheet, 'Georreferencias: Archivo hasta (nombre)', dt.geoArchivoHasta ?? '');
      addKV(sheet, 'Integrantes del Equipo', (dt.integrantesEquipo ?? []).join(', '));
      addKV(sheet, 'Comentarios Finales', dt.comentariosFinales ?? '');
    }

    const nombreBase = sanitizarNombreArchivo(exp.folio, exp.nombreLugar);

    // ── Excel solo ──────────────────────────────────────────────────────────
    if (!dto.incluirArchivos) {
      const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
      return new StreamableFile(buffer, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        disposition: `attachment; filename="${nombreBase}.xlsx"`,
        length: buffer.length,
      });
    }

    // ── Excel + ZIP con multimedia ──────────────────────────────────────────
    const excelBuffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const zip = new AdmZip();
    zip.addFile(`${nombreBase}.xlsx`, excelBuffer);

    const archivos = await this.multimediaRepo.findByExpedienteId(exp.id);
    for (const a of archivos) {
      if (a.tipo === 'ficha_pdf') continue;
      const archivoConContenido = await this.multimediaRepo.findOneWithContent(a.id);
      if (archivoConContenido?.contenido) {
        const carpeta = a.seccion ? `archivos/${a.seccion}` : 'archivos';
        const contenidoBuffer = Buffer.isBuffer(archivoConContenido.contenido)
          ? archivoConContenido.contenido
          : Buffer.from(archivoConContenido.contenido);
        zip.addFile(`${carpeta}/${a.nombre}`, contenidoBuffer);
      }
    }

    const zipBuffer = zip.toBuffer();
    return new StreamableFile(zipBuffer, {
      type: 'application/zip',
      disposition: `attachment; filename="${nombreBase}.zip"`,
      length: zipBuffer.length,
    });
  }

  // ── Generar catálogo completo (admin) ───────────────────────────────────────

  @Post('generar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Administrador')
  @HttpCode(200)
  async generarCatalogo(@Query() query: { comunidad?: string }): Promise<StreamableFile> {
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
    (headerRow as any).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8B1A1A' } };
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
        fechaCreacion: exp.fechaCreacion ? new Date(exp.fechaCreacion).toLocaleDateString('es-MX') : '',
      });
    });

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        (row as any).fill = rowNumber % 2 === 0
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

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const filename = `catalogo-sirer-pi-${Date.now()}.xlsx`;
    return new StreamableFile(buffer, {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: `attachment; filename="${filename}"`,
      length: buffer.length,
    });
  }
}
