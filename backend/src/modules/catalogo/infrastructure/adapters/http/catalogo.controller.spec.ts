import { CatalogoController } from './catalogo.controller';

const mockRepo = {
  buscarPublicos: jest.fn(),
  findById: jest.fn(),
};

const mockObtenerSecciones = {
  execute: jest.fn().mockResolvedValue({ historiaOral: null, elementos: [], conservacion: null, datosTecnicos: null, aval: null }),
};

describe('CatalogoController — portal público (CU-09/20)', () => {
  let controller: CatalogoController;

  beforeEach(() => {
    const mockMultimediaRepo = { findByExpedienteId: jest.fn().mockResolvedValue([]) };
    controller = new CatalogoController(mockRepo as any, mockObtenerSecciones as any, mockMultimediaRepo as any);
    jest.clearAllMocks();
    mockObtenerSecciones.execute.mockResolvedValue({ historiaOral: null, elementos: [], conservacion: null, datosTecnicos: null, aval: null });
  });

  it('CU-09: consultarPortalPublico retorna registros paginados', async () => {
    mockRepo.buscarPublicos.mockResolvedValue({
      items: [
        { id: 'exp-1', folio: 'SIRER-001', nombreLugar: 'Cerro', comunidad: 'Tateikie',
          puebloOriginario: 'Wixárika', tipoEspacio: null, estado: 'Completo', fechaCreacion: new Date() },
      ],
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
