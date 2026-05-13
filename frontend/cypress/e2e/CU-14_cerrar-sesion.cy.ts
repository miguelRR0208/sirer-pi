// CU-14 — Cerrar sesión
// Actor: Investigador / Administrador / Autoridad Indígena
describe('CU-14 — Cerrar sesión', () => {
  beforeEach(() => {
    cy.loginComoAdmin();
  });

  it('el botón de cerrar sesión es visible en el dashboard', () => {
    cy.contains('Cerrar sesión').should('be.visible');
  });

  it('al cerrar sesión se elimina el token y redirige al login', () => {
    cy.contains('Cerrar sesión').click({ force: true });
    cy.url().should('include', '/login').or('eq', Cypress.config('baseUrl') + '/');
    cy.window().its('localStorage').invoke('getItem', 'access_token').should('be.null');
  });

  it('tras cerrar sesión no se puede acceder a rutas protegidas', () => {
    cy.contains('Cerrar sesión').click({ force: true });
    cy.visit('/dashboard');
    cy.url().should('not.include', '/dashboard');
  });
});
