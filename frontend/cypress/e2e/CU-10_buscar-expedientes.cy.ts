// CU-10 — Consultar y buscar expedientes
// Actor: Investigador / Autoridad Indígena (Administrador puede ver para CU-12)
describe('CU-10 — Consultar y buscar expedientes', () => {
  context('Como Investigador', () => {
    beforeEach(() => {
      cy.loginComoInvestigador();
      cy.visit('/expedientes');
    });

    it('muestra la lista de expedientes con tabla y columnas correctas', () => {
      cy.contains('Expedientes').should('be.visible');
      cy.contains('Nombre del Lugar').should('be.visible');
      cy.contains('Comunidad').should('be.visible');
      cy.contains('Estado').should('be.visible');
    });

    it('puede buscar expedientes por nombre', () => {
      cy.get('input[placeholder*="Buscar"]').type('Cerro');
      cy.get('button[type="submit"]').click();
      cy.get('table tbody tr').should('exist');
    });

    it('muestra mensaje cuando no hay resultados', () => {
      cy.get('input[placeholder*="Buscar"]').type('xyzabcnoencontrado123');
      cy.get('button[type="submit"]').click();
      cy.contains('No se encontraron expedientes').should('be.visible');
    });

    it('puede ver el detalle de un expediente', () => {
      cy.get('button[title="Ver detalle"]').first().click();
      cy.url().should('match', /\/expedientes\/.+/);
    });
  });

  context('Como Administrador', () => {
    beforeEach(() => {
      cy.loginComoAdmin();
      cy.visit('/expedientes');
    });

    it('Administrador puede ver la lista de expedientes (necesario para CU-12)', () => {
      cy.contains('Expedientes').should('be.visible');
      cy.get('table').should('exist');
    });
  });
});
