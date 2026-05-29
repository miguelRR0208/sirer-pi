import { EditarConservacionRiesgosUseCase } from './editar-conservacion-riesgos.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';

const mockConservacionRepo = { upsert: jest.fn() };

describe('EditarConservacionRiesgosUseCase', () => {
  let useCase: EditarConservacionRiesgosUseCase;
  let domainService: ExpedienteDomainService;

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarConservacionRiesgosUseCase(
      mockConservacionRepo as any,
      domainService,
    );
    jest.clearAllMocks();
  });

  it('guarda conservación y riesgos y retorna expedienteId', async () => {
    mockConservacionRepo.upsert.mockResolvedValue(undefined);

    const result = await useCase.execute('exp-1', {
      expedienteId: 'exp-1',
      danosHumanos: 'Grafiti en piedras',
      danosNaturales: 'Erosión',
    });

    expect(result.expedienteId).toBe('exp-1');
    expect(mockConservacionRepo.upsert).toHaveBeenCalledTimes(1);
  });

  it('guarda conservación solo con riesgos', async () => {
    mockConservacionRepo.upsert.mockResolvedValue(undefined);

    const result = await useCase.execute('exp-1', {
      expedienteId: 'exp-1',
      riesgosHumanos: 'Talamontes',
      riesgosNaturales: 'Incendios',
    });

    expect(result.expedienteId).toBe('exp-1');
    expect(mockConservacionRepo.upsert).toHaveBeenCalledTimes(1);
  });
});
