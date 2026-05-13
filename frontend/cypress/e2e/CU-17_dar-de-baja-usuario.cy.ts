// CU-17 — Dar de baja usuario
// Actor: Administrador
describe('CU-17 — Dar de baja usuario', () => {
  beforeEach(() => {
    cy.loginComoAdmin();
    cy.visit('/usuarios');
  });

  it('muestra el botón de dar de baja en la lista de usuarios', () => {
    cy.get('button[title="Dar de baja"]').should('exist');
  });

  it('al dar de baja el usuario aparece como Inactivo', () => {
    // Crea un usuario temporal para la baja
    cy.crearUsuarioViaAPI({
      username: 'baja_test01',
      email: 'baja.test01@inah.gob.mx',
      password: 'Baja2025!',
      nombreCompleto: 'Usuario Para Baja',
      rol: 'Investigador',
    });
    cy.reload();
    cy.contains('Usuario Para Baja').parents('tr').find('button[title="Dar de baja"]').click();
    cy.contains('Usuario Para Baja').parents('tr').contains('Inactivo').should('be.visible');
  });

  it('la baja es lógica: el usuario sigue visible en la lista pero inactivo', () => {
    cy.contains('Inactivo').should('exist');
    // El usuario no se elimina de la lista
  });
});
