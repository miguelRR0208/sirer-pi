import { EditarUbicacionGeograficaUseCase } from './editar-ubicacion-geografica.use-case';
import { GeoDomainService } from '../../domain/geo.domain-service';
import { Ubicacion } from '../../domain/entities/ubicacion.entity';
import { CoordenadasInvalidasException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = {
  upsert: jest.fn(),
  findByExpedienteId: jest.fn(),
};

const baseInput = {
  expedienteId: 'exp-1',
  estado: 'Jalisco',
  municipio: 'Mezquitic',
  localidad: 'San Andrés',
  tipoPropiedad: 'comunal' as const,
  tipoGeorreferencia: 'punto' as const,
  latDecimal: 22.5,
  lngDecimal: -103.5,
  puntosPoligonal: [],
};

describe('EditarUbicacionGeograficaUseCase', () => {
  let useCase: EditarUbicacionGeograficaUseCase;
  let domainService: GeoDomainService;

  beforeEach(() => {
    domainService = new GeoDomainService();
    useCase = new EditarUbicacionGeograficaUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('guarda ubicación con coordenadas válidas', async () => {
    const ub = new Ubicacion();
    ub.expedienteId = 'exp-1';
    ub.latDecimal = 22.5;
    ub.lngDecimal = -103.5;
    ub.puntosPoligonal = [];
    mockRepo.upsert.mockResolvedValue(ub);

    const result = await useCase.execute('exp-1', baseInput);
    expect(result.expedienteId).toBe('exp-1');
    expect(result.coordenadasPunto).toEqual({ lat: 22.5, lng: -103.5 });
  });

  it('lanza CoordenadasInvalidasException si lat fuera de rango', async () => {
    await expect(
      useCase.execute('exp-1', { ...baseInput, latDecimal: 95 }),
    ).rejects.toThrow(CoordenadasInvalidasException);
  });

  it('lanza CoordenadasInvalidasException si lng fuera de rango', async () => {
    await expect(
      useCase.execute('exp-1', { ...baseInput, lngDecimal: 200 }),
    ).rejects.toThrow(CoordenadasInvalidasException);
  });
});
