import { EditarAvalComunitarioUseCase } from './editar-aval-comunitario.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';
import { AvalComunitario } from '../../domain/entities/aval-comunitario.entity';

const mockAvalRepo = { upsert: jest.fn() };

describe('EditarAvalComunitarioUseCase', () => {
  let useCase: EditarAvalComunitarioUseCase;
  let domainService: ExpedienteDomainService;

  const inputValido = (extra?: object) => ({
    expedienteId: 'exp-1',
    autoridad: 'Consejo Mayor',
    participantes: [{ nombre: 'Don Pedro', cargo: 'Gobernador' }],
    usuarioRol: 'Investigador',
    ...extra,
  });

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarAvalComunitarioUseCase(mockAvalRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('guarda aval comunitario y retorna expedienteId con conteo de participantes', async () => {
    const aval = new AvalComunitario();
    aval.participantes = [{ nombre: 'Don Pedro', cargo: 'Gobernador' }];
    mockAvalRepo.upsert.mockResolvedValue(aval);

    const result = await useCase.execute('exp-1', inputValido());

    expect(result.expedienteId).toBe('exp-1');
    expect(result.participantesGuardados).toBe(1);
    expect(mockAvalRepo.upsert).toHaveBeenCalledTimes(1);
  });

  it('guarda aval con múltiples participantes', async () => {
    const aval = new AvalComunitario();
    aval.participantes = [
      { nombre: 'A', cargo: 'C1' },
      { nombre: 'B', cargo: 'C2' },
      { nombre: 'C', cargo: 'C3' },
    ];
    mockAvalRepo.upsert.mockResolvedValue(aval);

    const result = await useCase.execute('exp-1', inputValido({ participantes: aval.participantes, usuarioRol: 'AutoridadIndigena' }));

    expect(result.participantesGuardados).toBe(3);
  });

  it('llama validarRolAval antes de guardar (flujo DS del diagrama CU-08)', async () => {
    const aval = new AvalComunitario();
    aval.participantes = [{ nombre: 'X', cargo: 'Y' }];
    mockAvalRepo.upsert.mockResolvedValue(aval);

    const spy = jest.spyOn(domainService, 'validarRolAval');
    await useCase.execute('exp-1', inputValido());

    expect(spy).toHaveBeenCalledWith('Investigador');
    expect(mockAvalRepo.upsert).toHaveBeenCalledTimes(1);
  });

  it('lanza excepción si el rol no es Investigador ni AutoridadIndigena', async () => {
    await expect(
      useCase.execute('exp-1', inputValido({ usuarioRol: 'Ciudadano' })),
    ).rejects.toThrow();
    expect(mockAvalRepo.upsert).not.toHaveBeenCalled();
  });
});
