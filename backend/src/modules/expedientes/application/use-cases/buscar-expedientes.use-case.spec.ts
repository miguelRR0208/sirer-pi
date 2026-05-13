import { BuscarExpedientesUseCase } from './buscar-expedientes.use-case';
import { Expediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = {
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  save: jest.fn(),
  findById: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  updateSeccion: jest.fn(),
  darDeBaja: jest.fn(),
  guardarHistoriaOral: jest.fn(),
  actualizarIndicadorFicha: jest.fn(),
  verificarCompletitud: jest.fn(),
};

describe('BuscarExpedientesUseCase', () => {
  let useCase: BuscarExpedientesUseCase;

  const expedienteMock = (): Expediente => {
    const e = new Expediente();
    e.id = 'exp-1';
    e.folio = 'SIRER-001';
    e.estado = 'Borrador';
    e.investigadorId = 'user-1';
    return e;
  };

  beforeEach(() => {
    useCase = new BuscarExpedientesUseCase(mockRepo as any);
    jest.clearAllMocks();
  });

  it('retorna lista paginada de expedientes con total', async () => {
    const items = [expedienteMock()];
    mockRepo.buscar.mockResolvedValue({ items, total: 1 });

    const result = await useCase.execute({}, 'user-1', 'Investigador');

    expect(result.resultados).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(mockRepo.buscar).toHaveBeenCalledWith({}, { rol: 'Investigador', usuarioId: 'user-1' });
  });

  it('getById retorna el expediente cuando el usuario tiene permiso', async () => {
    const exp = expedienteMock();
    mockRepo.findByIdConPermiso.mockResolvedValue(exp);

    const result = await useCase.getById('exp-1', 'user-1', 'Investigador');

    expect(result.id).toBe('exp-1');
  });

  it('getById lanza ExpedienteNoEncontradoException si no existe o sin permiso', async () => {
    mockRepo.findByIdConPermiso.mockResolvedValue(null);

    await expect(useCase.getById('no-existe', 'user-1', 'Investigador')).rejects.toThrow(
      ExpedienteNoEncontradoException,
    );
  });
});
