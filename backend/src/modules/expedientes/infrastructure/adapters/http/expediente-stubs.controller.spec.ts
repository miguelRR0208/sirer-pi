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
  );
}

describe('ExpedienteController — publicar / despublicar (CU-21/22)', () => {
  let controller: ExpedienteController;

  beforeEach(() => {
    controller = buildController();
  });

  it('CU-21: publicarExpediente solo permite rol Administrador', () => {
    const roles = rolesOf(ExpedienteController.prototype.publicarExpediente);
    expect(roles).toContain('Administrador');
    expect(roles).not.toContain('Investigador');
    expect(roles).not.toContain('AutoridadIndigena');
  });

  it('CU-22: despublicarExpediente solo permite rol Administrador', () => {
    const roles = rolesOf(ExpedienteController.prototype.despublicarExpediente);
    expect(roles).toContain('Administrador');
    expect(roles).not.toContain('Investigador');
    expect(roles).not.toContain('AutoridadIndigena');
  });
});
