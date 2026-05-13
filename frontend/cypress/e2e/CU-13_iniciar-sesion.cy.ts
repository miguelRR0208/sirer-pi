// CU-13 — Iniciar sesión
// Actor: Investigador / Administrador / Autoridad Indígena
describe('CU-13 — Iniciar sesión', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('muestra el formulario de login al acceder a la raíz', () => {
    cy.contains('Iniciar Sesión').should('be.visible');
    cy.get('input[autocomplete="username"]').should('exist');
    cy.get('input[type="password"]').should('exist');
  });

  it('Administrador inicia sesión correctamente y llega al dashboard', () => {
    cy.get('input[autocomplete="username"]').type('admin');
    cy.get('input[type="password"]').type('Admin2025!');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    cy.contains('Panel Principal').should('be.visible');
  });

  it('muestra error con credenciales inválidas', () => {
    cy.get('input[autocomplete="username"]').type('usuario_falso');
    cy.get('input[type="password"]').type('clavemalísima');
    cy.get('button[type="submit"]').click();
    cy.contains('Credenciales inválidas').should('be.visible');
    cy.url().should('not.include', '/dashboard');
  });

  it('no permite acceder al dashboard sin autenticación', () => {
    cy.clearLocalStorage();
    cy.visit('/dashboard');
    cy.url().should('include', '/login').or('not.include', '/dashboard');
  });

  it('el botón queda deshabilitado mientras procesa la solicitud', () => {
    cy.get('input[autocomplete="username"]').type('admin');
    cy.get('input[type="password"]').type('Admin2025!');
    cy.get('button[type="submit"]').click();
    // El botón se deshabilita durante la carga
    cy.get('button[type="submit"]').should('be.disabled');
  });
});
