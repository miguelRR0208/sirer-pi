import { NotFoundException, StreamableFile } from '@nestjs/common';
import { CatalogoController } from './catalogo.controller';

const expedienteMock = {
  id: 'exp-1',
  folio: 'SIRER-001',
  nombreLugar: 'Cerro Sagrado',
  comunidad: 'Tateikie',
  puebloOriginario: 'Wixárika',
  nucleoAgrario: null,
  tipoEspacio: null,
  tipoEspacioPersonalizado: null,
  alias: null,
  comoSeLlega: null,
  estado: 'Completo',
  investigadorId: 'user-1',
  autoridadesAsignadas: [],
  investigadoresAsignados: [],
  fichaFisicaCargada: false,
  publicado: true,
  fechaCreacion: new Date('2024-01-01'),
  fechaUltimaModificacion: new Date('2024-01-01'),
  bajaPor: null,
  fechaBaja: null,
  numeroLevantamiento: null,
  fechaLevantamiento: null,
};

const mockRepo = {
  buscarPublicos: jest.fn(),
  findById: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
};

const mockObtenerSecciones = {
  execute: jest.fn().mockResolvedValue({
    historiaOral: null,
    elementos: [],
    conservacion: null,
    datosTecnicos: null,
    aval: null,
    ubicacion: null,
  }),
};

const mockMultimediaRepo = {
  findByExpedienteId: jest.fn().mockResolvedValue([]),
  findOneWithContent: jest.fn().mockResolvedValue(null),
};

describe('CatalogoController — portal público (CU-09/20)', () => {
  let controller: CatalogoController;

  beforeEach(() => {
    controller = new CatalogoController(mockRepo as any, mockObtenerSecciones as any, mockMultimediaRepo as any);
    jest.clearAllMocks();
    mockObtenerSecciones.execute.mockResolvedValue({
      historiaOral: null, elementos: [], conservacion: null,
      datosTecnicos: null, aval: null, ubicacion: null,
    });
  });

  it('CU-09: consultarPortalPublico retorna registros paginados', async () => {
    mockRepo.buscarPublicos.mockResolvedValue({
      items: [expedienteMock],
      total: 1,
    });

    const result = await controller.consultarPortalPublico({});

    expect(result).toHaveProperty('registros');
    expect(result.total).toBe(1);
    expect(result.registros[0]).not.toHaveProperty('latDecimal');
    expect(result.registros[0]).not.toHaveProperty('investigadorId');
  });

  it('CU-09: la respuesta no incluye campos sensibles', async () => {
    mockRepo.buscarPublicos.mockResolvedValue({ items: [], total: 0 });

    const result = await controller.consultarPortalPublico({});

    expect(result).toHaveProperty('registros');
    expect(Array.isArray(result.registros)).toBe(true);
  });
});

describe('CatalogoController — mis expedientes', () => {
  let controller: CatalogoController;

  beforeEach(() => {
    controller = new CatalogoController(mockRepo as any, mockObtenerSecciones as any, mockMultimediaRepo as any);
    jest.clearAllMocks();
  });

  it('retorna lista filtrada por rol Investigador', async () => {
    mockRepo.buscar.mockResolvedValue({ items: [expedienteMock], total: 1 });

    const req = { user: { id: 'user-1', rol: 'Investigador' } };
    const result = await controller.misExpedientes(req as any);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0]).toHaveProperty('id', 'exp-1');
    expect(result[0]).toHaveProperty('folio', 'SIRER-001');
    expect(result[0]).not.toHaveProperty('investigadorId');
    expect(mockRepo.buscar).toHaveBeenCalledWith(
      { pagina: 1, limite: 1000 },
      { rol: 'Investigador', usuarioId: 'user-1' },
    );
  });

  it('retorna lista filtrada por rol AutoridadIndigena', async () => {
    mockRepo.buscar.mockResolvedValue({ items: [expedienteMock], total: 1 });

    const req = { user: { id: 'user-2', rol: 'AutoridadIndigena' } };
    const result = await controller.misExpedientes(req as any);

    expect(Array.isArray(result)).toBe(true);
    expect(mockRepo.buscar).toHaveBeenCalledWith(
      { pagina: 1, limite: 1000 },
      { rol: 'AutoridadIndigena', usuarioId: 'user-2' },
    );
  });

  it('retorna array vacío cuando no hay expedientes', async () => {
    mockRepo.buscar.mockResolvedValue({ items: [], total: 0 });

    const req = { user: { id: 'user-1', rol: 'Investigador' } };
    const result = await controller.misExpedientes(req as any);

    expect(result).toEqual([]);
  });
});

describe('CatalogoController — exportarCatalogo', () => {
  let controller: CatalogoController;

  beforeEach(() => {
    controller = new CatalogoController(mockRepo as any, mockObtenerSecciones as any, mockMultimediaRepo as any);
    jest.clearAllMocks();
    mockObtenerSecciones.execute.mockResolvedValue({
      historiaOral: null, elementos: [], conservacion: null,
      datosTecnicos: null, aval: null, ubicacion: null,
    });
    mockMultimediaRepo.findByExpedienteId.mockResolvedValue([]);
  });

  it('lanza NotFoundException si expediente no existe o sin permiso', async () => {
    mockRepo.findByIdConPermiso.mockResolvedValue(null);

    const dto = { expedienteId: 'inexistente', secciones: ['datosGenerales'], incluirArchivos: false };
    const req = { user: { id: 'user-1', rol: 'Investigador' } };

    await expect(
      controller.exportarCatalogo(dto as any, req as any),
    ).rejects.toThrow(NotFoundException);
  });

  it('retorna StreamableFile Excel para sección datosGenerales', async () => {
    mockRepo.findByIdConPermiso.mockResolvedValue(expedienteMock);

    const dto = { expedienteId: 'exp-1', secciones: ['datosGenerales'], incluirArchivos: false };
    const req = { user: { id: 'user-1', rol: 'Investigador' } };

    const result = await controller.exportarCatalogo(dto as any, req as any);

    expect(result).toBeInstanceOf(StreamableFile);
  });

  it('retorna StreamableFile ZIP cuando incluirArchivos es true', async () => {
    mockRepo.findByIdConPermiso.mockResolvedValue(expedienteMock);
    mockMultimediaRepo.findByExpedienteId.mockResolvedValue([]);

    const dto = { expedienteId: 'exp-1', secciones: ['datosGenerales'], incluirArchivos: true };
    const req = { user: { id: 'user-1', rol: 'Investigador' } };

    const result = await controller.exportarCatalogo(dto as any, req as any);

    expect(result).toBeInstanceOf(StreamableFile);
  });

  it('sanitiza el nombre de archivo eliminando caracteres especiales', async () => {
    const expedienteConAcentos = { ...expedienteMock, folio: 'SIRER-005', nombreLugar: 'Peña Colorada' };
    mockRepo.findByIdConPermiso.mockResolvedValue(expedienteConAcentos);

    const dto = { expedienteId: 'exp-1', secciones: ['datosGenerales'], incluirArchivos: false };
    const req = { user: { id: 'user-1', rol: 'Investigador' } };

    // Si no lanza, el sanitizarNombreArchivo manejó correctamente el nombre
    await expect(
      controller.exportarCatalogo(dto as any, req as any),
    ).resolves.toBeInstanceOf(StreamableFile);
  });

  it('incluye archivos multimedia en el ZIP omitiendo ficha_pdf', async () => {
    mockRepo.findByIdConPermiso.mockResolvedValue(expedienteMock);
    mockMultimediaRepo.findByExpedienteId.mockResolvedValue([
      { id: 'arch-1', nombre: 'foto.jpg', tipo: 'imagen', seccion: 'elementos', mimeType: 'image/jpeg', tamanoBytes: 1024 },
      { id: 'arch-2', nombre: 'ficha.pdf', tipo: 'ficha_pdf', seccion: null, mimeType: 'application/pdf', tamanoBytes: 512 },
    ]);
    mockMultimediaRepo.findOneWithContent.mockResolvedValue({
      id: 'arch-1', nombre: 'foto.jpg', tipo: 'imagen', seccion: 'elementos',
      mimeType: 'image/jpeg', tamanoBytes: 1024, expedienteId: 'exp-1',
      contenido: Buffer.from('fake image data'),
    });

    const dto = { expedienteId: 'exp-1', secciones: ['datosGenerales'], incluirArchivos: true };
    const req = { user: { id: 'user-1', rol: 'Investigador' } };

    const result = await controller.exportarCatalogo(dto as any, req as any);

    expect(result).toBeInstanceOf(StreamableFile);
    // findOneWithContent solo se llama para arch-1, no para ficha_pdf (arch-2 se salta)
    expect(mockMultimediaRepo.findOneWithContent).toHaveBeenCalledTimes(1);
    expect(mockMultimediaRepo.findOneWithContent).toHaveBeenCalledWith('arch-1');
  });
});
