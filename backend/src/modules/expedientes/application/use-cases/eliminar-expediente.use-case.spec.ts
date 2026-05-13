import { EliminarExpedienteUseCase } from './eliminar-expediente.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { Expediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = {
  findById: jest.fn(),
  darDeBaja: jest.fn(),
  save: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  updateSeccion: jest.fn(),
};

const makeExpediente = (estado: string, investigadorId = 'user-1'): Expediente => {
  const exp = new Expediente();
  exp.id = 'exp-1';
  exp.estado = estado as any;
  exp.investigadorId = investigadorId;
  return exp;
};

describe('EliminarExpedienteUseCase', () => {
  let useCase: EliminarExpedienteUseCase;
  let domainService: ExpedienteDomainService;

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EliminarExpedienteUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('Admin puede eliminar cualquier expediente', async () => {
    mockRepo.findById.mockResolvedValue(makeExpediente('En revisión', 'otro-user'));
    mockRepo.darDeBaja.mockResolvedValue(undefined);

    const result = await useCase.execute('exp-1', 'admin-1', 'Administrador');
    expect(result.estado).toBe('Eliminado');
    expect(result.bajaPor).toBe('admin-1');
    expect(mockRepo.darDeBaja).toHaveBeenCalledWith('exp-1', 'admin-1');
  });

  it('Investigador puede eliminar su propio Borrador', async () => {
    mockRepo.findById.mockResolvedValue(makeExpediente('Borrador', 'user-1'));
    mockRepo.darDeBaja.mockResolvedValue(undefined);

    const result = await useCase.execute('exp-1', 'user-1', 'Investigador');
    expect(result.estado).toBe('Eliminado');
  });

  it('Investigador NO puede eliminar Borrador ajeno', async () => {
    mockRepo.findById.mockResolvedValue(makeExpediente('Borrador', 'otro-user'));
    await expect(
      useCase.execute('exp-1', 'user-1', 'Investigador'),
    ).rejects.toThrow();
  });

  it('Investigador NO puede eliminar expediente en revisión', async () => {
    mockRepo.findById.mockResolvedValue(makeExpediente('En revisión', 'user-1'));
    await expect(
      useCase.execute('exp-1', 'user-1', 'Investigador'),
    ).rejects.toThrow();
  });

  it('lanza ExpedienteNoEncontradoException si no existe', async () => {
    mockRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute('bad', 'user-1', 'Administrador'),
    ).rejects.toThrow(ExpedienteNoEncontradoException);
  });
});
