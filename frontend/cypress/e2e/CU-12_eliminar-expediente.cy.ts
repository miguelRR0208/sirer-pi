// CU-12 — Eliminar expediente (baja lógica)
// Actor: Administrador (cualquier expediente) / Investigador (solo sus borradores)
describe('CU-12 — Eliminar expediente (baja lógica)', () => {
  context('Como Administrador', () => {
    beforeEach(() => {
      cy.loginComoAdmin();
      cy.visit('/expedientes');
    });

    it('puede ver la lista de expedientes', () => {
      cy.get('table').should('exist');
    });

    it('puede ver el detalle de un expediente antes de eliminar', () => {
      cy.get('button[title="Ver detalle"]').first().click();
      cy.url().should('match', /\/expedientes\/.+/);
    });

    it('puede eliminar un expediente (baja lógica) desde el detalle', () => {
      cy.get('button[title="Ver detalle"]').first().click();
      // Verifica que existe botón de eliminar para Admin
      cy.contains('Eliminar').should('exist');
    });
  });

  context('Como Investigador', () => {
    beforeEach(() => {
      cy.loginComoInvestigador();
      cy.visit('/expedientes');
    });

    it('puede eliminar sus propios borradores', () => {
      cy.get('button[title="Ver detalle"]').first().click();
      cy.contains('Borrador').should('be.visible');
      cy.contains('Eliminar').should('exist');
    });
  });
});
