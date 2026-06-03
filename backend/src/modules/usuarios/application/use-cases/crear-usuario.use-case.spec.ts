import { CrearUsuarioUseCase } from './crear-usuario.use-case';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { Usuario } from '../../domain/entities/usuario.entity';
import { UsuarioDuplicadoException, CamposObligatoriosException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = { findByUsername: jest.fn(), findByEmail: jest.fn(), save: jest.fn(), findById: jest.fn(), darDeBaja: jest.fn() };

describe('CrearUsuarioUseCase', () => {
  let useCase: CrearUsuarioUseCase;
  let domainService: UsuarioDomainService;

  beforeEach(() => {
    domainService = new UsuarioDomainService();
    useCase = new CrearUsuarioUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('crea usuario con datos válidos y retorna id, username, rol y activo=true', async () => {
    mockRepo.findByUsername.mockResolvedValue(null);
    mockRepo.findByEmail.mockResolvedValue(null);
    const u = new Usuario();
    u.id = 'u-1';
    u.username = 'inv01';
    u.rol = 'Investigador';
    u.activo = true;
    mockRepo.save.mockResolvedValue(u);

    const result = await useCase.execute({
      username: 'inv01',
      email: 'inv@test.com',
      password: 'Pass1234!',
      nombreCompleto: 'Investigador Uno',
      rol: 'Investigador',
    });

    expect(result.username).toBe('inv01');
    expect(result.activo).toBe(true);
    expect(mockRepo.save).toHaveBeenCalledTimes(1);
  });

  it('lanza UsuarioDuplicadoException si el username ya existe', async () => {
    mockRepo.findByUsername.mockResolvedValue({ id: 'existing' });

    await expect(
      useCase.execute({ username: 'inv01', email: 'e@e.com', password: 'P1!', nombreCompleto: 'X', rol: 'Investigador' }),
    ).rejects.toThrow(UsuarioDuplicadoException);
  });

  it('lanza CamposObligatoriosException si falta el campo rol', async () => {
    mockRepo.findByUsername.mockResolvedValue(null);
    mockRepo.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({ username: 'inv02', email: 'e@e.com', password: 'P1!', nombreCompleto: 'Y', rol: '' as any }),
    ).rejects.toThrow(CamposObligatoriosException);
  });
});
