import 'reflect-metadata';
import { UsuarioController } from './usuario.controller';
import { ROLES_KEY } from '../../../../../shared/decorators/roles.decorator';
import {
  UsuarioDuplicadoException,
  CamposObligatoriosException,
} from '../../../../../shared/exceptions/domain.exceptions';

function rolesOf(method: Function): string[] {
  return Reflect.getMetadata(ROLES_KEY, method) ?? [];
}

// CU-15: Crear usuario / CU-16: Modificar usuario / CU-17: Dar de baja usuario
describe('UsuarioController', () => {
  let controller: UsuarioController;
  const mockCrear = jest.fn();
  const mockModificar = jest.fn();
  const mockBaja = jest.fn();
  const mockAlta = jest.fn();
  const mockEliminar = jest.fn();
  const mockRepo = { findAll: jest.fn(), findById: jest.fn() };

  beforeEach(() => {
    controller = new UsuarioController(
      { execute: mockCrear }    as any,
      { execute: mockModificar } as any,
      { execute: mockBaja }     as any,
      { execute: mockAlta }     as any,
      { execute: mockEliminar } as any,
      mockRepo as any,
    );
    jest.clearAllMocks();
  });

  const reqAdmin = { user: { id: 'admin-1', sub: 'admin-1', rol: 'Administrador' } };

  // ─── CU-15: Crear usuario ─────────────────────────────────────────────────
  describe('CU-15 — Crear usuario', () => {
    it('solo Administrador está autorizado', () => {
      const roles = rolesOf(UsuarioController.prototype.crearUsuario);
      expect(roles).toContain('Administrador');
      expect(roles).not.toContain('Investigador');
      expect(roles).not.toContain('AutoridadIndigena');
    });

    it('crea usuario y retorna los datos del nuevo usuario', async () => {
      mockCrear.mockResolvedValue({ id: 'u-1', username: 'inv01', rol: 'Investigador', activo: true });

      const dto = {
        username: 'inv01',
        email: 'inv@inah.gob.mx',
        password: 'Pass1234!',
        nombreCompleto: 'Investigador Uno',
        rol: 'Investigador' as const,
      };
      const result = await controller.crearUsuario(dto as any);

      expect(result.username).toBe('inv01');
      expect(result.activo).toBe(true);
      expect(mockCrear).toHaveBeenCalledWith(dto);
    });

    it('propaga UsuarioDuplicadoException si el username ya existe', async () => {
      mockCrear.mockRejectedValue(new UsuarioDuplicadoException());

      await expect(
        controller.crearUsuario({
          username: 'inv01', email: 'e@e.com', password: 'P1!',
          nombreCompleto: 'X', rol: 'Investigador' as any,
        }),
      ).rejects.toThrow(UsuarioDuplicadoException);
    });

    it('propaga CamposObligatoriosException si falta el campo rol', async () => {
      mockCrear.mockRejectedValue(new CamposObligatoriosException(['rol']));

      await expect(
        controller.crearUsuario({
          username: 'inv02', email: 'e@e.com', password: 'P1!',
          nombreCompleto: 'Y', rol: '' as any,
        }),
      ).rejects.toThrow(CamposObligatoriosException);
    });
  });

  // ─── CU-16: Modificar usuario ─────────────────────────────────────────────
  describe('CU-16 — Modificar usuario', () => {
    it('solo Administrador está autorizado', () => {
      const roles = rolesOf(UsuarioController.prototype.modificarUsuario);
      expect(roles).toContain('Administrador');
      expect(roles).not.toContain('Investigador');
    });

    it('modifica usuario y retorna los datos actualizados', async () => {
      mockModificar.mockResolvedValue({ id: 'u-1', username: 'inv01', rol: 'Administrador', activo: true });

      const result = await controller.modificarUsuario('u-1', { rol: 'Administrador' } as any, reqAdmin);

      expect(result.rol).toBe('Administrador');
      expect(mockModificar).toHaveBeenCalledWith('u-1', { rol: 'Administrador' }, 'admin-1');
    });
  });

  // ─── CU-17: Dar de baja usuario ───────────────────────────────────────────
  describe('CU-17 — Dar de baja usuario', () => {
    it('solo Administrador está autorizado', () => {
      const roles = rolesOf(UsuarioController.prototype.darDeBaja);
      expect(roles).toContain('Administrador');
      expect(roles).not.toContain('Investigador');
    });

    it('llama al use case con el id del usuario y del administrador que ejecuta la baja', async () => {
      mockBaja.mockResolvedValue(undefined);

      await controller.darDeBaja('u-2', reqAdmin);

      expect(mockBaja).toHaveBeenCalledWith('u-2', 'admin-1');
    });
  });

  // ─── Dar de alta usuario ──────────────────────────────────────────────────
  describe('Dar de alta usuario', () => {
    it('solo Administrador está autorizado', () => {
      const roles = rolesOf(UsuarioController.prototype.darDeAlta);
      expect(roles).toContain('Administrador');
      expect(roles).not.toContain('Investigador');
    });

    it('llama al use case con el id del usuario', async () => {
      mockAlta.mockResolvedValue({ id: 'u-3', activo: true });

      const result = await controller.darDeAlta('u-3');

      expect(result.activo).toBe(true);
      expect(mockAlta).toHaveBeenCalledWith('u-3');
    });
  });

  // ─── Eliminar usuario ─────────────────────────────────────────────────────
  describe('Eliminar usuario', () => {
    it('solo Administrador está autorizado', () => {
      const roles = rolesOf(UsuarioController.prototype.eliminarUsuario);
      expect(roles).toContain('Administrador');
      expect(roles).not.toContain('Investigador');
    });

    it('llama al use case con el id del usuario', async () => {
      mockEliminar.mockResolvedValue({ id: 'u-4', eliminado: true });

      const result = await controller.eliminarUsuario('u-4');

      expect(result.eliminado).toBe(true);
      expect(mockEliminar).toHaveBeenCalledWith('u-4');
    });
  });

  // ─── Listar y obtener (prerequisito de CU-16 y CU-17) ────────────────────
  describe('listarUsuarios — prerequisito de gestión', () => {
    it('solo Administrador está autorizado', () => {
      const roles = rolesOf(UsuarioController.prototype.listarUsuarios);
      expect(roles).toContain('Administrador');
      expect(roles).not.toContain('Investigador');
    });

    it('retorna la lista paginada de usuarios con total', async () => {
      mockRepo.findAll.mockResolvedValue([
        { id: 'u-1', username: 'inv01', rol: 'Investigador', activo: true },
        { id: 'u-2', username: 'admin', rol: 'Administrador', activo: true },
      ]);

      const result = await controller.listarUsuarios();

      expect(result.resultados).toHaveLength(2);
      expect(result.total).toBe(2);
    });
  });

  describe('obtenerPerfil — datos del usuario autenticado', () => {
    it('todos los roles autenticados pueden consultar su perfil', () => {
      const roles = rolesOf(UsuarioController.prototype.obtenerPerfil);
      expect(roles).toContain('Administrador');
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
    });

    it('retorna el perfil del usuario según el id del JWT', async () => {
      mockRepo.findById.mockResolvedValue({ id: 'inv-1', username: 'inv01', rol: 'Investigador' });
      const req = { user: { id: 'inv-1' } };

      const result = await controller.obtenerPerfil(req);

      expect(result.username).toBe('inv01');
      expect(mockRepo.findById).toHaveBeenCalledWith('inv-1');
    });
  });
});
