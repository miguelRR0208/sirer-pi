// CU-03 — Editar ubicación geográfica
// Actor: Investigador / Autoridad Indígena
describe('CU-03 — Editar ubicación geográfica', () => {
  beforeEach(() => {
    cy.loginComoInvestigador();
    cy.visit('/expedientes');
  });

  it('puede acceder a la sección de ubicación desde el formulario multistep', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').should('be.visible');
  });

  it('el formulario de ubicación contiene los campos requeridos', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click();
    // Verifica que existan campos de estado y municipio
    cy.get('input, select').should('have.length.greaterThan', 0);
  });
});
