import { ExpedienteController } from './expediente.controller';
import { ROLES_KEY } from '../../../../../shared/decorators/roles.decorator';

function rolesOf(method: Function): string[] {
  return Reflect.getMetadata(ROLES_KEY, method) ?? [];
}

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
    { execute: noop } as any,
    { execute: noop } as any,
    { upsert: noop, findByExpedienteId: noop } as any,
    { save: noop, asignarAutoridades: noop, asignarInvestigadores: noop, buscar: noop } as any,
  );
}

describe('ExpedienteController — publicar / despublicar (CU-21/22)', () => {
  let controller: ExpedienteController;

  beforeEach(() => {
    controller = buildController();
  });

  it('CU-21: publicarExpediente solo permite Investigador (CU-21 R-01)', () => {
    const roles = rolesOf(ExpedienteController.prototype.publicarExpediente);
    expect(roles).toEqual(['Investigador']);
    expect(roles).not.toContain('AutoridadIndigena');
  });

  it('CU-22: despublicarExpediente solo permite Investigador (CU-22 R-01)', () => {
    const roles = rolesOf(ExpedienteController.prototype.despublicarExpediente);
    expect(roles).toEqual(['Investigador']);
    expect(roles).not.toContain('AutoridadIndigena');
  });
});
