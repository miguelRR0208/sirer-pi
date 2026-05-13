import { IniciarSesionUseCase } from './iniciar-sesion.use-case';
import {
  CredencialesInvalidasException,
  UsuarioInactivoException,
} from '../../../../shared/exceptions/domain.exceptions';

const mockUsuarioRepo = { findByUsername: jest.fn() };

const mockAuthService = {
  validarCredenciales: jest.fn(),
  verificarActivo: jest.fn(),
  generarToken: jest.fn(),
};

describe('IniciarSesionUseCase', () => {
  let useCase: IniciarSesionUseCase;

  beforeEach(() => {
    useCase = new IniciarSesionUseCase(mockUsuarioRepo as any, mockAuthService as any);
    jest.clearAllMocks();
  });

  it('inicia sesión y retorna accessToken con rol cuando las credenciales son válidas', async () => {
    const usuario = { id: 'u-1', username: 'inv01', rol: 'Investigador', activo: true };
    mockUsuarioRepo.findByUsername.mockResolvedValue(usuario);
    mockAuthService.validarCredenciales.mockResolvedValue(undefined);
    mockAuthService.verificarActivo.mockReturnValue(undefined);
    mockAuthService.generarToken.mockReturnValue('jwt.token.aqui');

    const result = await useCase.execute('inv01', 'pass123');

    expect(result.accessToken).toBe('jwt.token.aqui');
    expect(result.rol).toBe('Investigador');
    expect(mockAuthService.validarCredenciales).toHaveBeenCalledWith(usuario, 'pass123');
  });

  it('lanza CredencialesInvalidasException si el usuario no existe', async () => {
    mockUsuarioRepo.findByUsername.mockResolvedValue(null);

    await expect(useCase.execute('noexiste', 'pass')).rejects.toThrow(CredencialesInvalidasException);
  });

  it('lanza CredencialesInvalidasException si la contraseña es incorrecta', async () => {
    const usuario = { id: 'u-1', username: 'inv01', rol: 'Investigador', activo: true };
    mockUsuarioRepo.findByUsername.mockResolvedValue(usuario);
    mockAuthService.validarCredenciales.mockRejectedValue(new CredencialesInvalidasException());

    await expect(useCase.execute('inv01', 'mala')).rejects.toThrow(CredencialesInvalidasException);
  });

  it('lanza UsuarioInactivoException si el usuario está inactivo', async () => {
    const usuario = { id: 'u-1', username: 'inv01', rol: 'Investigador', activo: false };
    mockUsuarioRepo.findByUsername.mockResolvedValue(usuario);
    mockAuthService.validarCredenciales.mockResolvedValue(undefined);
    mockAuthService.verificarActivo.mockImplementation(() => { throw new UsuarioInactivoException(); });

    await expect(useCase.execute('inv01', 'pass')).rejects.toThrow(UsuarioInactivoException);
  });
});
