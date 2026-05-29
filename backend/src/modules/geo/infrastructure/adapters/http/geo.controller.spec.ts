import { GeoController } from './geo.controller';

describe('GeoController', () => {
  it('se instancia correctamente', () => {
    const controller = new GeoController();
    expect(controller).toBeDefined();
  });
});
