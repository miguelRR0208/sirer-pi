// CU-16 — Modificar usuario
// Actor: Administrador
describe('CU-16 — Modificar usuario', () => {
  beforeEach(() => {
    cy.loginComoAdmin();
    cy.visit('/usuarios');
  });

  it('muestra la lista de usuarios con botón de editar', () => {
    cy.contains('Gestión de Usuarios').should('be.visible');
    cy.get('button[title="Editar"]').should('exist');
  });

  it('el botón editar navega al formulario de edición del usuario', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.url().should('match', /\/usuarios\/.+\/editar/);
    cy.contains('Editar Usuario').should('be.visible');
  });

  it('guarda cambios en el nombre completo del usuario', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.get('input[placeholder*="Nombre completo"]').clear().type('Nombre Actualizado CU16');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/usuarios');
    cy.contains('Nombre Actualizado CU16').should('be.visible');
  });

  it('puede cambiar el rol del usuario', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.get('select').select('AutoridadIndigena');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/usuarios');
  });
});
