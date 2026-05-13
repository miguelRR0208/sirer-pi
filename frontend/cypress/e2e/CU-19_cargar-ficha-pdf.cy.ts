// CU-19 — Cargar ficha técnica PDF
// Actor: Investigador / Autoridad Indígena
describe('CU-19 — Cargar ficha técnica PDF', () => {
  beforeEach(() => {
    cy.loginComoInvestigador();
    cy.visit('/expedientes');
    cy.get('button[title="Editar"]').first().click();
  });

  it('muestra la sección de carga de ficha PDF en el formulario', () => {
    cy.contains('Ficha PDF').should('be.visible');
  });

  it('puede navegar a la sección de ficha PDF', () => {
    cy.contains('Ficha PDF').click({ force: true });
    cy.get('input[type="file"], button').should('exist');
  });
});
