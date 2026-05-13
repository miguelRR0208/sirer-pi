import 'reflect-metadata';
import { GeoController } from './geo.controller';
import { ROLES_KEY } from '../../../../../shared/decorators/roles.decorator';
import { CoordenadasInvalidasException } from '../../../../../shared/exceptions/domain.exceptions';

function rolesOf(method: Function): string[] {
  return Reflect.getMetadata(ROLES_KEY, method) ?? [];
}

// CU-03: Editar ubicación geográfica
describe('GeoController — CU-03: Editar ubicación geográfica', () => {
  let controller: GeoController;
  const mockEditar = jest.fn();

  beforeEach(() => {
    controller = new GeoController({ execute: mockEditar } as any);
    jest.clearAllMocks();
  });

  describe('Permisos (RF-13)', () => {
    it('actores autorizados: Investigador y AutoridadIndigena', () => {
      const roles = rolesOf(GeoController.prototype.editarUbicacion);
      expect(roles).toContain('Investigador');
      expect(roles).toContain('AutoridadIndigena');
    });

    it('Administrador no puede editar la ubicación geográfica', () => {
      const roles = rolesOf(GeoController.prototype.editarUbicacion);
      expect(roles).not.toContain('Administrador');
    });
  });

  describe('Flujo', () => {
    const reqInv = { user: { id: 'inv-1', sub: 'inv-1', rol: 'Investigador' } };

    it('guarda la ubicación y vincula el expedienteId', async () => {
      mockEditar.mockResolvedValue({
        expedienteId: 'exp-1',
        coordenadasPunto: { lat: 22.5, lng: -103.5 },
      });
      const dto = {
        estado: 'Jalisco', municipio: 'Mezquitic', localidad: 'San Andrés',
        tipoPropiedad: 'comunal', tipoGeorreferencia: 'punto',
        latDecimal: 22.5, lngDecimal: -103.5, puntosPoligonal: [],
      };

      const result = await controller.editarUbicacion('exp-1', dto as any, reqInv);

      expect(result.expedienteId).toBe('exp-1');
      expect(mockEditar).toHaveBeenCalledWith('exp-1', { ...dto, expedienteId: 'exp-1' });
    });

    it('propaga CoordenadasInvalidasException si las coordenadas están fuera de rango', async () => {
      mockEditar.mockRejectedValue(new CoordenadasInvalidasException());

      await expect(
        controller.editarUbicacion('exp-1', { latDecimal: 200, lngDecimal: 0 } as any, reqInv),
      ).rejects.toThrow(CoordenadasInvalidasException);
    });
  });
});
