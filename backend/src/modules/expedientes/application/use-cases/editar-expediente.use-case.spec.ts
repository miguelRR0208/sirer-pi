import { EditarExpedienteUseCase } from './editar-expediente.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { Expediente } from '../../domain/entities/expediente.entity';
import {
  ExpedienteNoEncontradoException,
  ExpedienteNoEditableException,
} from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = {
  findById: jest.fn(),
  updateSeccion: jest.fn(),
  save: jest.fn(),
  existeNumeroLevantamiento: jest.fn(),
  buscar: jest.fn(),
  findByIdConPermiso: jest.fn(),
  darDeBaja: jest.fn(),
};

const makeExpediente = (estado: string): Expediente => {
  const exp = new Expediente();
  exp.id = 'exp-1';
  exp.estado = estado as any;
  exp.investigadorId = 'user-1';
  exp.fechaUltimaModificacion = new Date();
  return exp;
};

describe('EditarExpedienteUseCase', () => {
  let useCase: EditarExpedienteUseCase;
  let domainService: ExpedienteDomainService;

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarExpedienteUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('edita una sección de un expediente en Borrador', async () => {
    const exp = makeExpediente('Borrador');
    const updated = { ...exp, fechaUltimaModificacion: new Date() };
    mockRepo.findById.mockResolvedValue(exp);
    mockRepo.updateSeccion.mockResolvedValue(updated);

    const result = await useCase.execute('exp-1', 'datos-generales', { alias: 'Nuevo' }, 'user-1');
    expect(result.id).toBe('exp-1');
    expect(mockRepo.updateSeccion).toHaveBeenCalledWith('exp-1', 'datos-generales', { alias: 'Nuevo' });
  });

  it('lanza ExpedienteNoEncontradoException si no existe', async () => {
    mockRepo.findById.mockResolvedValue(null);
    await expect(
      useCase.execute('bad-id', 'datos-generales', {}, 'user-1'),
    ).rejects.toThrow(ExpedienteNoEncontradoException);
  });

  it('lanza ExpedienteNoEditableException si estado es Completo', async () => {
    mockRepo.findById.mockResolvedValue(makeExpediente('Completo'));
    await expect(
      useCase.execute('exp-1', 'datos-generales', {}, 'user-1'),
    ).rejects.toThrow(ExpedienteNoEditableException);
  });
});
