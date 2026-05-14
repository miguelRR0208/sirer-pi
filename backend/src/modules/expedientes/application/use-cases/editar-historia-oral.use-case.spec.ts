import { EditarHistoriaOralUseCase } from './editar-historia-oral.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { Expediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException, CamposObligatoriosException } from '../../../../shared/exceptions/domain.exceptions';

const mockExpedienteRepo = {
  findById: jest.fn(),
  guardarHistoriaOral: jest.fn(),
  save: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  updateSeccion: jest.fn(),
  actualizarIndicadorFicha: jest.fn(),
  verificarCompletitud: jest.fn(),
  darDeBaja: jest.fn(),
};

const mockMultimediaRepo = { save: jest.fn() };
const mockHistoriaOralAdapter = { guardarHistoriaOral: jest.fn() };

describe('EditarHistoriaOralUseCase', () => {
  let useCase: EditarHistoriaOralUseCase;
  let domainService: ExpedienteDomainService;

  const expedienteBorrador = (): Expediente => {
    const e = new Expediente();
    e.id = 'exp-1';
    e.estado = 'Borrador';
    return e;
  };

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarHistoriaOralUseCase(mockExpedienteRepo as any, mockMultimediaRepo as any, domainService, mockHistoriaOralAdapter as any);
    jest.clearAllMocks();
  });

  it('edita historia oral con relatos e informantes válidos', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(expedienteBorrador());
    mockHistoriaOralAdapter.guardarHistoriaOral.mockResolvedValue(undefined);

    const result = await useCase.execute('exp-1', {
      expedienteId: 'exp-1',
      historiaRelatos: 'Relato del lugar sagrado',
      informantes: [{ nombre: 'Don José', procedencia: 'Sierra', cargoRol: 'Anciano' }],
    });

    expect(result.expedienteId).toBe('exp-1');
    expect(result.archivosGuardados).toBe(0);
    expect(mockHistoriaOralAdapter.guardarHistoriaOral).toHaveBeenCalledTimes(1);
  });

  it('lanza ExpedienteNoEncontradoException si el expediente no existe', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('no-existe', { expedienteId: 'no-existe', historiaRelatos: 'Texto' }),
    ).rejects.toThrow(ExpedienteNoEncontradoException);
  });

  it('lanza CamposObligatoriosException si hay historia pero no informantes', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(expedienteBorrador());

    await expect(
      useCase.execute('exp-1', { expedienteId: 'exp-1', historiaRelatos: 'Relato sin informantes', informantes: [] }),
    ).rejects.toThrow(CamposObligatoriosException);
  });
});
