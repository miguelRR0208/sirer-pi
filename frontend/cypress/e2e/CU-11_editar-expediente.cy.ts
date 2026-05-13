// CU-11 — Editar expediente existente
// Actor: Investigador (SOLO Investigador)
describe('CU-11 — Editar expediente existente', () => {
  beforeEach(() => {
    cy.loginComoInvestigador();
    cy.visit('/expedientes');
  });

  it('el botón Editar es visible en la lista de expedientes', () => {
    cy.get('button[title="Editar"]').should('exist');
  });

  it('navega al formulario de edición al hacer clic en Editar', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.url().should('match', /\/expedientes\/.+/);
  });

  it('muestra las secciones del expediente para editar', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Datos Generales').should('be.visible');
  });
});
