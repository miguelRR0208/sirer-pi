// CU-12 — Eliminar expediente (baja lógica)
// Actor: solo el Investigador que creó el expediente puede eliminarlo
describe('CU-12 — Eliminar expediente (baja lógica)', () => {
  context('Como Administrador', () => {
    beforeEach(() => {
      cy.loginComoAdmin();
      cy.visit('/expedientes');
    });

    it('puede ver la lista de expedientes', () => {
      cy.get('table').should('exist');
    });

    it('puede ver el detalle de un expediente', () => {
      cy.get('button[title="Ver detalle"]').first().click();
      cy.url().should('match', /\/expedientes\/.+/);
    });

    it('no ve el botón Eliminar en el detalle', () => {
      cy.get('button[title="Ver detalle"]').first().click();
      cy.contains('button', 'Eliminar').should('not.exist');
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
      cy.contains('button', 'Eliminar').should('exist');
    });
  });
});
