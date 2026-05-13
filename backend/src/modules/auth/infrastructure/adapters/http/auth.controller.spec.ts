import { AuthController } from './auth.controller';
import {
  CredencialesInvalidasException,
  UsuarioInactivoException,
} from '../../../../../shared/exceptions/domain.exceptions';

// CU-13: Iniciar sesión / CU-14: Cerrar sesión
describe('AuthController', () => {
  let controller: AuthController;
  const mockIniciar = jest.fn();
  const mockCerrar = jest.fn();

  beforeEach(() => {
    controller = new AuthController(
      { execute: mockIniciar } as any,
      { execute: mockCerrar } as any,
    );
    jest.clearAllMocks();
  });

  // ─── CU-13: Iniciar sesión ────────────────────────────────────────────────
  describe('CU-13 — Iniciar sesión', () => {
    it('retorna accessToken y rol cuando las credenciales son válidas', async () => {
      mockIniciar.mockResolvedValue({ accessToken: 'jwt.token', rol: 'Investigador' });

      const result = await controller.login({ username: 'inv01', password: 'Pass1!' });

      expect(result.accessToken).toBe('jwt.token');
      expect(result.rol).toBe('Investigador');
      expect(mockIniciar).toHaveBeenCalledWith('inv01', 'Pass1!');
    });

    it('propaga CredencialesInvalidasException cuando el usuario no existe', async () => {
      mockIniciar.mockRejectedValue(new CredencialesInvalidasException());

      await expect(
        controller.login({ username: 'noexiste', password: 'x' }),
      ).rejects.toThrow(CredencialesInvalidasException);
    });

    it('propaga CredencialesInvalidasException cuando la contraseña es incorrecta', async () => {
      mockIniciar.mockRejectedValue(new CredencialesInvalidasException());

      await expect(
        controller.login({ username: 'inv01', password: 'mala' }),
      ).rejects.toThrow(CredencialesInvalidasException);
    });

    it('propaga UsuarioInactivoException cuando el usuario está dado de baja', async () => {
      mockIniciar.mockRejectedValue(new UsuarioInactivoException());

      await expect(
        controller.login({ username: 'inactivo', password: 'P1!' }),
      ).rejects.toThrow(UsuarioInactivoException);
    });

    it('CU-13 no requiere autenticación previa (ruta pública)', () => {
      const { ROLES_KEY } = require('../../../../../shared/decorators/roles.decorator');
      const roles: string[] = Reflect.getMetadata(ROLES_KEY, AuthController.prototype.login) ?? [];
      expect(roles).toHaveLength(0);
    });
  });

  // ─── CU-14: Cerrar sesión ─────────────────────────────────────────────────
  describe('CU-14 — Cerrar sesión', () => {
    it('invalida el token y retorna mensaje de confirmación', async () => {
      mockCerrar.mockResolvedValue(undefined);
      const req = { headers: { authorization: 'Bearer jwt.token.aqui' } };

      const result = await controller.logout(req);

      expect(result).toEqual({ mensaje: 'Sesión cerrada' });
      expect(mockCerrar).toHaveBeenCalledWith('jwt.token.aqui');
    });

    it('maneja ausencia de header Authorization sin lanzar error', async () => {
      mockCerrar.mockResolvedValue(undefined);
      const req = { headers: {} };

      const result = await controller.logout(req);
      expect(result).toEqual({ mensaje: 'Sesión cerrada' });
      expect(mockCerrar).toHaveBeenCalledWith('');
    });
  });
});
