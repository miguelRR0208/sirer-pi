import { CatalogoController } from './catalogo.controller';
import { FuncionalidadNoDisponibleException } from '../../../../../shared/exceptions/domain.exceptions';

describe('CatalogoController — CUs deshabilitados', () => {
  let controller: CatalogoController;

  beforeEach(() => {
    controller = new CatalogoController();
  });

  it('CU-09: consultarPortalPublico lanza FuncionalidadNoDisponibleException con status 501', () => {
    expect(() => controller.consultarPortalPublico({})).toThrow(FuncionalidadNoDisponibleException);
    try {
      controller.consultarPortalPublico({});
    } catch (e: any) {
      expect(e.getStatus()).toBe(501);
      expect(e.getResponse().mensaje).toContain('CU-09');
    }
  });

  it('CU-20: generarCatalogo lanza FuncionalidadNoDisponibleException con status 501', () => {
    expect(() => controller.generarCatalogo()).toThrow(FuncionalidadNoDisponibleException);
    try {
      controller.generarCatalogo();
    } catch (e: any) {
      expect(e.getStatus()).toBe(501);
      expect(e.getResponse().mensaje).toContain('CU-20');
    }
  });
});
