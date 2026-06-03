import 'reflect-metadata';
import { ExpedienteController } from './expediente.controller';
import { ROLES_KEY } from '../../../../../shared/decorators/roles.decorator';
import {
  CamposObligatoriosException,
} from '../../../../../shared/exceptions/domain.exceptions';

function rolesOf(method: Function): string[] {
  return Reflect.getMetadata(ROLES_KEY, method) ?? [];
}

// Helpers de usuario para pruebas
const reqInvestigador = { user: { id: 'inv-1', sub: 'inv-1', rol: 'Investigador' } };
const reqAdmin        = { user: { id: 'adm-1', sub: 'adm-1', rol: 'Administrador' } };
const reqAutoridad    = { user: { id: 'aut-1', sub: 'aut-1', rol: 'AutoridadIndigena' } };

describe('ExpedienteController', () => {
  let ctrl: ExpedienteController;
  const mockCrear          = jest.fn();
  const mockDatosGen       = jest.fn();
  const mockEditarExp      = jest.fn();
  const mockEliminar       = jest.fn();
  const mockBuscar         = jest.fn();
  const mockHistoria       = jest.fn();
  const mockElementos      = jest.fn();
  const mockConservacion   = jest.fn();
  const mockDatosTecnicos  = jest.fn();
  const mockAval           = jest.fn();
  const mockPublicar       = jest.fn();
  const mockDespublicar    = jest.fn();

  beforeEach(() => {
    ctrl = new ExpedienteController(
      { execute: mockCrear }         as any,
      { execute: mockDatosGen }      as any,
      { execute: mockEditarExp }     as any,
      { execute: mockEliminar }      as any,
      { execute: mockBuscar, getById: jest.fn() } as any,
      { execute: mockHistoria }      as any,
      { execute: mockElementos }     as any,
      { execute: mockConservacion }  as any,
      { execute: mockDatosTecnicos } as any,
      { execute: mockAval }          as any,
      { execute: jest.fn() }         as any,
      { execute: jest.fn() }         as any,
      { execute: mockPublicar }      as any,
      { execute: mockDespublicar }   as any,
      { upsert: jest.fn(), findByExpedienteId: jest.fn() } as any,
      { save: jest.fn(), asignarAutoridades: jest.fn(), asignarInvestigadores: jest.fn(), buscar: jest.fn() } as any,
    );
    jest.clearAllMocks();
  });

  // ─── CU-01: Crear nuevo registro ──────────────────────────────────────────
  describe('CU-01 — Crear nuevo registro', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.crearExpediente);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
    });

    it('Administrador no puede crear expedientes', () => {
      const roles = rolesOf(ExpedienteController.prototype.crearExpediente);
      expect(roles).not.toContain('Administrador');
    });

    it('llama al use case y vincula investigadorId del JWT al expediente', async () => {
      mockCrear.mockResolvedValue({ id: 'exp-1', folio: 'SIRER-001', estado: 'Borrador', fechaCreacion: new Date() });
      const dto = { puebloOriginario: 'Wixárika', comunidad: 'Tateikie', nombreLugar: 'Cerro sagrado' };

      const result = await ctrl.crearExpediente(dto as any, reqInvestigador);

      expect(result.folio).toBe('SIRER-001');
      expect(result.estado).toBe('Borrador');
      expect(mockCrear).toHaveBeenCalledWith({ ...dto, investigadorId: 'inv-1' });
    });

    it('propaga CamposObligatoriosException cuando faltan campos requeridos', async () => {
      mockCrear.mockRejectedValue(new CamposObligatoriosException(['nombreLugar']));

      await expect(
        ctrl.crearExpediente({ puebloOriginario: 'X', comunidad: 'Y', nombreLugar: '' } as any, reqInvestigador),
      ).rejects.toThrow(CamposObligatoriosException);
    });
  });

  // ─── CU-02: Editar datos generales ────────────────────────────────────────
  describe('CU-02 — Editar datos generales', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarDatosGenerales);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
    });

    it('Administrador no puede editar datos generales', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarDatosGenerales);
      expect(roles).not.toContain('Administrador');
    });

    it('Investigador: llama al use case con usuarioId del JWT', async () => {
      mockDatosGen.mockResolvedValue({ id: 'exp-1', estado: 'Borrador', fechaActualizacion: new Date() });
      const dto = { nombreLugar: 'Cerro actualizado' };

      const result = await ctrl.editarDatosGenerales('exp-1', dto as any, reqInvestigador);

      expect(result.estado).toBe('Borrador');
      expect(mockDatosGen).toHaveBeenCalledWith('exp-1', { ...dto, usuarioId: 'inv-1' });
    });

    it('AutoridadIndigena: también puede editar datos generales', async () => {
      mockDatosGen.mockResolvedValue({ id: 'exp-1', estado: 'Borrador', fechaActualizacion: new Date() });

      await ctrl.editarDatosGenerales('exp-1', {} as any, reqAutoridad);

      expect(mockDatosGen).toHaveBeenCalledWith('exp-1', { usuarioId: 'aut-1' });
    });
  });

  // ─── CU-04: Editar historia oral ──────────────────────────────────────────
  describe('CU-04 — Editar historia oral', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarHistoriaOral);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
      expect(roles).not.toContain('Administrador');
    });

    it('llama al use case con el expedienteId correcto', async () => {
      mockHistoria.mockResolvedValue({ expedienteId: 'exp-1' });
      const dto = { descripcionRitual: 'Rito de lluvia' };

      await ctrl.editarHistoriaOral('exp-1', dto as any, reqInvestigador);

      expect(mockHistoria).toHaveBeenCalledWith('exp-1', { ...dto, expedienteId: 'exp-1' });
    });
  });

  // ─── CU-05: Editar elementos físicos ──────────────────────────────────────
  describe('CU-05 — Editar elementos físicos', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarElementosFisicos);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
      expect(roles).not.toContain('Administrador');
    });

    it('llama al use case con el expedienteId correcto', async () => {
      mockElementos.mockResolvedValue({});
      await ctrl.editarElementosFisicos('exp-1', {} as any, reqInvestigador);
      expect(mockElementos).toHaveBeenCalledWith('exp-1', { expedienteId: 'exp-1' });
    });
  });

  // ─── CU-06: Editar conservación y riesgos ─────────────────────────────────
  describe('CU-06 — Editar conservación y riesgos', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarConservacion);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
      expect(roles).not.toContain('Administrador');
    });

    it('llama al use case con el expedienteId correcto', async () => {
      mockConservacion.mockResolvedValue({});
      await ctrl.editarConservacion('exp-1', {} as any, reqInvestigador);
      expect(mockConservacion).toHaveBeenCalledWith('exp-1', { expedienteId: 'exp-1' });
    });
  });

  // ─── CU-07: Editar datos técnicos ─────────────────────────────────────────
  describe('CU-07 — Editar datos técnicos del levantamiento', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarDatosTecnicos);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
      expect(roles).not.toContain('Administrador');
    });

    it('llama al use case con el expedienteId correcto', async () => {
      mockDatosTecnicos.mockResolvedValue({});
      await ctrl.editarDatosTecnicos('exp-1', {} as any, reqInvestigador);
      expect(mockDatosTecnicos).toHaveBeenCalledWith('exp-1', { expedienteId: 'exp-1' });
    });
  });

  // ─── CU-08: Editar aval comunitario ───────────────────────────────────────
  describe('CU-08 — Editar aval comunitario', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarAvalComunitario);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
      expect(roles).not.toContain('Administrador');
    });

    it('pasa el usuarioRol del JWT al use case para validación de aval', async () => {
      mockAval.mockResolvedValue({});
      const dto = { representanteNombre: 'Juan López' };

      await ctrl.editarAvalComunitario('exp-1', dto as any, reqAutoridad);

      expect(mockAval).toHaveBeenCalledWith('exp-1', {
        ...dto,
        expedienteId: 'exp-1',
        usuarioRol: 'AutoridadIndigena',
      });
    });
  });

  // ─── CU-10: Consultar y buscar expedientes ────────────────────────────────
  describe('CU-10 — Consultar y buscar expedientes', () => {
    it('actores autorizados: Investigador, Administrador y AutoridadIndigena', () => {
      const roles = rolesOf(ExpedienteController.prototype.buscarExpedientes);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('Administrador');
      expect(roles).toContain('AutoridadIndigena');
    });

    it('Ciudadano no puede acceder al buscador interno (usa portal público)', () => {
      const roles = rolesOf(ExpedienteController.prototype.buscarExpedientes);
      expect(roles).not.toContain('Ciudadano');
    });

    it('pasa los filtros, el usuarioId y el rol al use case', async () => {
      mockBuscar.mockResolvedValue({ resultados: [], total: 0 });
      const query = { comunidad: 'Tateikie', pagina: 1, limite: 20 };

      await ctrl.buscarExpedientes(query as any, reqInvestigador);

      expect(mockBuscar).toHaveBeenCalledWith(query, 'inv-1', 'Investigador');
    });
  });

  // ─── CU-11: Editar expediente existente ───────────────────────────────────
  describe('CU-11 — Editar expediente existente', () => {
    it('actor autorizado: solo Investigador', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarExpediente);
      expect(roles).toEqual(['Investigador']);
    });

    it('Administrador no puede editar expedientes', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarExpediente);
      expect(roles).not.toContain('Administrador');
    });

    it('AutoridadIndigena no puede editar expedientes por este endpoint', () => {
      const roles = rolesOf(ExpedienteController.prototype.editarExpediente);
      expect(roles).not.toContain('AutoridadIndigena');
    });

    it('llama al use case con seccion, datos y usuarioId del JWT', async () => {
      mockEditarExp.mockResolvedValue({ id: 'exp-1', estado: 'Borrador' });
      const body = { seccion: 'ubicacion' as any, datos: { municipio: 'Mezquitic' } };

      await ctrl.editarExpediente('exp-1', body, reqInvestigador);

      expect(mockEditarExp).toHaveBeenCalledWith('exp-1', 'ubicacion', { municipio: 'Mezquitic' }, 'inv-1');
    });
  });

  // ─── CU-12: Eliminar expediente (baja lógica) ─────────────────────────────
  describe('CU-12 — Eliminar expediente (baja lógica)', () => {
    it('actores autorizados: Investigador y AutoridadIndigena (CU-12 FA-01)', () => {
      const roles = rolesOf(ExpedienteController.prototype.eliminarExpediente);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
    });

    it('Administrador no puede eliminar expedientes', () => {
      const roles = rolesOf(ExpedienteController.prototype.eliminarExpediente);
      expect(roles).not.toContain('Administrador');
    });

    it('Investigador puede dar de baja sus propios borradores', async () => {
      mockEliminar.mockResolvedValue(undefined);

      await ctrl.eliminarExpediente('exp-2', reqInvestigador);

      expect(mockEliminar).toHaveBeenCalledWith('exp-2', 'inv-1', 'Investigador');
    });

    it('AutoridadIndigena puede dar de baja expedientes donde participó', async () => {
      mockEliminar.mockResolvedValue(undefined);

      await ctrl.eliminarExpediente('exp-3', reqAutoridad);

      expect(mockEliminar).toHaveBeenCalledWith('exp-3', 'aut-1', 'AutoridadIndigena');
    });
  });

  // ─── CU-21: Publicar expediente en portal ────────────────────────────────
  describe('CU-21 — Publicar expediente en portal', () => {
    it('actor autorizado: solo Investigador (CU-21 R-01)', () => {
      const roles = rolesOf(ExpedienteController.prototype.publicarExpediente);
      expect(roles).toEqual(['Investigador']);
    });

    it('AutoridadIndigena NO puede publicar expedientes', () => {
      const roles = rolesOf(ExpedienteController.prototype.publicarExpediente);
      expect(roles).not.toContain('AutoridadIndigena');
    });

    it('llama al use case con el expedienteId correcto', async () => {
      mockPublicar.mockResolvedValue({ publicado: true });

      const result = await ctrl.publicarExpediente('exp-1');

      expect(mockPublicar).toHaveBeenCalledWith('exp-1');
      expect(result).toEqual({ publicado: true });
    });
  });

  // ─── CU-22: Despublicar expediente ────────────────────────────────────────
  describe('CU-22 — Despublicar expediente', () => {
    it('actor autorizado: solo Investigador (CU-22 R-01)', () => {
      const roles = rolesOf(ExpedienteController.prototype.despublicarExpediente);
      expect(roles).toEqual(['Investigador']);
    });

    it('AutoridadIndigena NO puede despublicar expedientes', () => {
      const roles = rolesOf(ExpedienteController.prototype.despublicarExpediente);
      expect(roles).not.toContain('AutoridadIndigena');
    });

    it('llama al use case con el expedienteId correcto', async () => {
      mockDespublicar.mockResolvedValue({ publicado: false });

      const result = await ctrl.despublicarExpediente('exp-1');

      expect(mockDespublicar).toHaveBeenCalledWith('exp-1');
      expect(result).toEqual({ publicado: false });
    });
  });
});
