import { CrearExpedienteUseCase } from './crear-expediente.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { Expediente } from '../../domain/entities/expediente.entity';
import { CamposObligatoriosException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = {
  save: jest.fn(),
  findById: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  updateSeccion: jest.fn(),
  darDeBaja: jest.fn(),
};

describe('CrearExpedienteUseCase', () => {
  let useCase: CrearExpedienteUseCase;
  let domainService: ExpedienteDomainService;

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new CrearExpedienteUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('crea un expediente con datos válidos', async () => {
    const exp = new Expediente();
    exp.id = 'uuid-1';
    exp.folio = 'SIRER-001';
    exp.estado = 'Borrador';
    exp.fechaCreacion = new Date();
    mockRepo.save.mockResolvedValue(exp);

    const result = await useCase.execute({
      puebloOriginario: 'Wixárika',
      comunidad: 'Tateikie',
      nombreLugar: 'Cerro sagrado',
      investigadorId: 'user-1',
    });

    expect(result.folio).toBe('SIRER-001');
    expect(result.estado).toBe('Borrador');
    expect(mockRepo.save).toHaveBeenCalledTimes(1);
  });

  it('lanza CamposObligatoriosException si falta puebloOriginario', async () => {
    await expect(
      useCase.execute({
        puebloOriginario: '' as any,
        comunidad: 'Tateikie',
        nombreLugar: 'Cerro',
        investigadorId: 'user-1',
      }),
    ).rejects.toThrow(CamposObligatoriosException);
  });

  it('lanza CamposObligatoriosException si falta comunidad', async () => {
    await expect(
      useCase.execute({
        puebloOriginario: 'Wixárika',
        comunidad: '',
        nombreLugar: 'Cerro',
        investigadorId: 'user-1',
      }),
    ).rejects.toThrow(CamposObligatoriosException);
  });
});
