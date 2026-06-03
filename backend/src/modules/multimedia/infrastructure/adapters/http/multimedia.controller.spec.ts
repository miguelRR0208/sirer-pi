import { MultimediaController } from './multimedia.controller';
import { ROLES_KEY } from '../../../../../shared/decorators/roles.decorator';

function rolesOf(method: Function): string[] {
  return Reflect.getMetadata(ROLES_KEY, method) ?? [];
}

describe('MultimediaController — CU-18/CU-19', () => {
  let controller: MultimediaController;
  const mockCargarMultimedia = jest.fn();
  const mockCargarFichaPDF = jest.fn();

  beforeEach(() => {
    controller = new MultimediaController(
      { execute: mockCargarMultimedia } as any,
      { execute: mockCargarFichaPDF } as any,
      { findByExpedienteId: jest.fn().mockResolvedValue([]) } as any,
      { findById: jest.fn(), actualizarIndicadorFicha: jest.fn(), cambiarEstado: jest.fn() } as any,
    );
    jest.clearAllMocks();
  });

  it('CU-18: cargarArchivos permite Investigador y AutoridadIndigena', () => {
    const roles = rolesOf(MultimediaController.prototype.cargarArchivos);
    expect(roles).toContain('Investigador');
    expect(roles).toContain('AutoridadIndigena');
    expect(roles).not.toContain('Administrador');
  });

  it('CU-18: cargarArchivos delega al use case', () => {
    mockCargarMultimedia.mockResolvedValue([]);
    const req = { user: { id: 'usr-1' } };
    controller.cargarArchivos('exp-1', [], req, undefined);
    expect(mockCargarMultimedia).toHaveBeenCalledWith('exp-1', [], 'usr-1', undefined);
  });

  it('CU-19: cargarFichaPDF permite Investigador y AutoridadIndigena', () => {
    const roles = rolesOf(MultimediaController.prototype.cargarFichaPDF);
    expect(roles).toContain('Investigador');
    expect(roles).toContain('AutoridadIndigena');
    expect(roles).not.toContain('Administrador');
  });
});
