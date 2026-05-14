import { ExpedienteController } from './expediente.controller';
import { FuncionalidadNoDisponibleException } from '../../../../../shared/exceptions/domain.exceptions';

const noop = () => ({} as any);

function buildController(): ExpedienteController {
  return new ExpedienteController(
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop, getById: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
    { execute: noop } as any,
  );
}

describe('ExpedienteController — CUs deshabilitados', () => {
  let controller: ExpedienteController;

  beforeEach(() => {
    controller = buildController();
  });

  it('CU-21: publicarExpediente lanza FuncionalidadNoDisponibleException con status 501', () => {
    expect(() => controller.publicarExpediente('exp-1')).toThrow(FuncionalidadNoDisponibleException);
    try {
      controller.publicarExpediente('exp-1');
    } catch (e: any) {
      expect(e.getStatus()).toBe(501);
      expect(e.getResponse().mensaje).toContain('CU-21');
    }
  });

  it('CU-22: despublicarExpediente lanza FuncionalidadNoDisponibleException con status 501', () => {
    expect(() => controller.despublicarExpediente('exp-1')).toThrow(FuncionalidadNoDisponibleException);
    try {
      controller.despublicarExpediente('exp-1');
    } catch (e: any) {
      expect(e.getStatus()).toBe(501);
      expect(e.getResponse().mensaje).toContain('CU-22');
    }
  });
});
