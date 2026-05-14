import { EditarDatosTecnicosUseCase } from './editar-datos-tecnicos.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { Expediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

const mockDatosTecnicosRepo = { upsert: jest.fn(), findByExpedienteId: jest.fn() };
const mockExpedienteRepo = {
  findById: jest.fn(),
  verificarCompletitud: jest.fn(),
  save: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  updateSeccion: jest.fn(),
  guardarHistoriaOral: jest.fn(),
  actualizarIndicadorFicha: jest.fn(),
  darDeBaja: jest.fn(),
};

describe('EditarDatosTecnicosUseCase', () => {
  let useCase: EditarDatosTecnicosUseCase;
  let domainService: ExpedienteDomainService;

  const expedienteBorrador = (): Expediente => {
    const e = new Expediente();
    e.id = 'exp-1';
    e.estado = 'Borrador';
    return e;
  };

  const inputValido = () => ({
    expedienteId: 'exp-1',
    fechaLevantamiento: new Date('2026-03-15'),
    horaInicio: '09:00',
    horaFin: '17:00',
    integrantesEquipo: ['Dr. Pérez', 'Lic. García'],
  });

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarDatosTecnicosUseCase(mockDatosTecnicosRepo as any, mockExpedienteRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('guarda datos técnicos válidos y retorna expedienteId y fichaFisicaCargada', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(expedienteBorrador());
    mockDatosTecnicosRepo.findByExpedienteId.mockResolvedValue(null);
    mockDatosTecnicosRepo.upsert.mockResolvedValue(undefined);
    mockExpedienteRepo.verificarCompletitud.mockResolvedValue(false);

    const result = await useCase.execute('exp-1', inputValido());

    expect(result.expedienteId).toBe('exp-1');
    expect(result.fichaFisicaCargada).toBe(false);
    expect(mockDatosTecnicosRepo.upsert).toHaveBeenCalledTimes(1);
  });

  it('lanza ExpedienteNoEncontradoException si el expediente no existe', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('no-existe', inputValido())).rejects.toThrow(ExpedienteNoEncontradoException);
  });

  it('acepta fechaLevantamiento nula y usa el valor existente', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(expedienteBorrador());
    mockDatosTecnicosRepo.findByExpedienteId.mockResolvedValue(null);
    mockDatosTecnicosRepo.upsert.mockResolvedValue(undefined);
    mockExpedienteRepo.verificarCompletitud.mockResolvedValue(false);

    const result = await useCase.execute('exp-1', { ...inputValido(), fechaLevantamiento: null as any });
    expect(result.expedienteId).toBe('exp-1');
  });
});
