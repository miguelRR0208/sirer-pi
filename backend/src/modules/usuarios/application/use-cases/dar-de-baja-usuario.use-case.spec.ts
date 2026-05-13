import { DarDeBajaUsuarioUseCase } from './dar-de-baja-usuario.use-case';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { Usuario } from '../../domain/entities/usuario.entity';
import { UsuarioNoEncontradoException, UsuarioYaInactivoException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = { findByUsername: jest.fn(), save: jest.fn(), findById: jest.fn(), darDeBaja: jest.fn() };

describe('DarDeBajaUsuarioUseCase', () => {
  let useCase: DarDeBajaUsuarioUseCase;
  let domainService: UsuarioDomainService;

  const usuarioActivo = (): Usuario => {
    const u = new Usuario();
    u.id = 'u-1';
    u.activo = true;
    return u;
  };

  const usuarioInactivo = (): Usuario => {
    const u = new Usuario();
    u.id = 'u-2';
    u.activo = false;
    return u;
  };

  beforeEach(() => {
    domainService = new UsuarioDomainService();
    useCase = new DarDeBajaUsuarioUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('da de baja usuario activo y retorna activo=false con fechaBaja', async () => {
    mockRepo.findById.mockResolvedValue(usuarioActivo());
    mockRepo.darDeBaja.mockResolvedValue(undefined);

    const result = await useCase.execute('u-1', 'admin-1');

    expect(result.activo).toBe(false);
    expect(result.bajaPor).toBe('admin-1');
    expect(result.fechaBaja).toBeInstanceOf(Date);
  });

  it('lanza UsuarioNoEncontradoException si el usuario no existe', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('no-existe', 'admin-1')).rejects.toThrow(UsuarioNoEncontradoException);
  });

  it('lanza UsuarioYaInactivoException si el usuario ya está dado de baja', async () => {
    mockRepo.findById.mockResolvedValue(usuarioInactivo());

    await expect(useCase.execute('u-2', 'admin-1')).rejects.toThrow(UsuarioYaInactivoException);
  });
});
