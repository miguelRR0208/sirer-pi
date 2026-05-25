import { EditarDatosGeneralesUseCase } from './editar-datos-generales.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { Expediente } from '../../domain/entities/expediente.entity';
import { ExpedienteNoEncontradoException, ExpedienteNoEditableException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = {
  save: jest.fn(),
  findById: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  updateSeccion: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  guardarHistoriaOral: jest.fn(),
  actualizarIndicadorFicha: jest.fn(),
  verificarCompletitud: jest.fn(),
  darDeBaja: jest.fn(),
};

describe('EditarDatosGeneralesUseCase', () => {
  let useCase: EditarDatosGeneralesUseCase;
  let domainService: ExpedienteDomainService;

  const expedienteBase = (estado = 'Borrador'): Expediente => {
    const e = new Expediente();
    e.id = 'exp-1';
    e.estado = estado as any;
    e.investigadorId = 'user-1';
    e.fechaUltimaModificacion = new Date();
    return e;
  };

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarDatosGeneralesUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('edita datos generales de expediente en Borrador y retorna id y estado', async () => {
    const exp = expedienteBase();
    mockRepo.findById.mockResolvedValue(exp);
    mockRepo.save.mockResolvedValue({ ...exp, puebloOriginario: 'Wixárika', estado: 'Borrador', fechaUltimaModificacion: new Date() });

    const result = await useCase.execute('exp-1', { puebloOriginario: 'Wixárika' as any, usuarioId: 'user-1' });

    expect(result.id).toBe('exp-1');
    expect(result.estado).toBe('Borrador');
    expect(mockRepo.save).toHaveBeenCalledTimes(1);
  });

  it('lanza ExpedienteNoEncontradoException si el expediente no existe', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('no-existe', { puebloOriginario: 'Wixárika' as any, usuarioId: 'user-1' })).rejects.toThrow(
      ExpedienteNoEncontradoException,
    );
  });

  it('lanza ExpedienteNoEditableException si el expediente está en estado Completo', async () => {
    mockRepo.findById.mockResolvedValue(expedienteBase('Completo'));

    await expect(useCase.execute('exp-1', { puebloOriginario: 'Wixárika' as any, usuarioId: 'user-1' })).rejects.toThrow(
      ExpedienteNoEditableException,
    );
  });
});
