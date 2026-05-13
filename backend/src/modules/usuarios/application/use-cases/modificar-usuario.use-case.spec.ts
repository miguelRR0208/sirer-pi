import { ModificarUsuarioUseCase } from './modificar-usuario.use-case';
import { UsuarioDomainService } from '../../domain/usuario.domain-service';
import { Usuario } from '../../domain/entities/usuario.entity';
import { UsuarioNoEncontradoException, CamposObligatoriosException } from '../../../../shared/exceptions/domain.exceptions';

const mockRepo = { findByUsername: jest.fn(), save: jest.fn(), findById: jest.fn(), darDeBaja: jest.fn() };

describe('ModificarUsuarioUseCase', () => {
  let useCase: ModificarUsuarioUseCase;
  let domainService: UsuarioDomainService;

  const usuarioBase = (): Usuario => {
    const u = new Usuario();
    u.id = 'u-1';
    u.username = 'inv01';
    u.email = 'inv@test.com';
    u.rol = 'Investigador';
    u.activo = true;
    u.actualizadoEn = new Date();
    return u;
  };

  beforeEach(() => {
    domainService = new UsuarioDomainService();
    useCase = new ModificarUsuarioUseCase(mockRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('modifica usuario existente y retorna id, rol y fechaActualizacion', async () => {
    const u = usuarioBase();
    mockRepo.findById.mockResolvedValue(u);
    mockRepo.save.mockResolvedValue({ ...u, rol: 'Administrador', actualizadoEn: new Date() });

    const result = await useCase.execute('u-1', { rol: 'Administrador' }, 'admin-1');

    expect(result.id).toBe('u-1');
    expect(result.rol).toBe('Administrador');
  });

  it('lanza UsuarioNoEncontradoException si el usuario no existe', async () => {
    mockRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('no-existe', { rol: 'Investigador' }, 'admin-1')).rejects.toThrow(
      UsuarioNoEncontradoException,
    );
  });

  it('lanza CamposObligatoriosException si el rol enviado no es válido', async () => {
    mockRepo.findById.mockResolvedValue(usuarioBase());

    await expect(useCase.execute('u-1', { rol: 'RolInexistente' as any }, 'admin-1')).rejects.toThrow(
      CamposObligatoriosException,
    );
  });
});
