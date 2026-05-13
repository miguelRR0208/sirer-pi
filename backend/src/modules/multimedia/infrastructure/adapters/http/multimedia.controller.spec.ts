import { MultimediaController } from './multimedia.controller';
import { FuncionalidadNoDisponibleException } from '../../../../../shared/exceptions/domain.exceptions';

describe('MultimediaController — CUs deshabilitados', () => {
  let controller: MultimediaController;

  beforeEach(() => {
    controller = new MultimediaController({} as any, {} as any);
  });

  it('CU-18: cargarArchivos lanza FuncionalidadNoDisponibleException', () => {
    expect(() => controller.cargarArchivos('exp-1', [], {})).toThrow(FuncionalidadNoDisponibleException);
  });

  it('CU-18: mensaje incluye próxima iteración', () => {
    try {
      controller.cargarArchivos('exp-1', [], {});
    } catch (e: any) {
      expect(e.getStatus()).toBe(501);
      expect(e.getResponse().mensaje).toContain('CU-18');
    }
  });
});
