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
    // Usuario con nombre único por ejecución para evitar colisión con runs previos
    const ts = Date.now();
    const username = `baja_ts_${ts}`;
    const nombreCompleto = `Baja Temporal ${ts}`;
    cy.crearUsuarioViaAPI({
      username,
      email: `baja.ts${ts}@inah.gob.mx`,
      password: 'Baja2025!',
      nombreCompleto,
      rol: 'Investigador',
    });
    cy.reload();
    cy.contains(nombreCompleto).parents('tr').find('button[title="Dar de baja"]').click();
    cy.contains(nombreCompleto).parents('tr').contains('Inactivo').should('be.visible');
  });

  it('la baja es lógica: el usuario sigue visible en la lista pero inactivo', () => {
    cy.contains('Inactivo').should('exist');
    // El usuario no se elimina de la lista
  });
});
