import { EditarElementosFisicosUseCase } from './editar-elementos-fisicos.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { CamposObligatoriosException } from '../../../../shared/exceptions/domain.exceptions';

const mockElementoRepo = { replaceAll: jest.fn() };
const mockExpedienteRepo = { actualizarDescripcionConformacion: jest.fn().mockResolvedValue(undefined) };

describe('EditarElementosFisicosUseCase', () => {
  let useCase: EditarElementosFisicosUseCase;
  let domainService: ExpedienteDomainService;

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarElementosFisicosUseCase(mockElementoRepo as any, mockExpedienteRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('guarda elementos físicos con tipos válidos y retorna conteo correcto', async () => {
    mockElementoRepo.replaceAll.mockResolvedValue([{}, {}]);

    const result = await useCase.execute('exp-1', {
      expedienteId: 'exp-1',
      elementos: [
        { tipo: 'Natural', forma: 'cuerpo_rocoso', largoM: 100 },
        { tipo: 'Natural transformado', forma: 'cueva', largoM: 2 },
      ],
    });

    expect(result.expedienteId).toBe('exp-1');
    expect(result.elementosGuardados).toBe(2);
    expect(mockElementoRepo.replaceAll).toHaveBeenCalledTimes(1);
  });

  it('guarda lista vacía de elementos sin error', async () => {
    mockElementoRepo.replaceAll.mockResolvedValue([]);

    const result = await useCase.execute('exp-1', { expedienteId: 'exp-1', elementos: [] });

    expect(result.elementosGuardados).toBe(0);
  });

  it('lanza CamposObligatoriosException si un elemento tiene tipo inválido', async () => {
    await expect(
      useCase.execute('exp-1', { expedienteId: 'exp-1', elementos: [{ tipo: 'Artificial' as any, forma: 'piedra' }] }),
    ).rejects.toThrow(CamposObligatoriosException);
  });
});
