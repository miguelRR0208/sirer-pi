// CU-15 — Crear usuario
// Actor: Administrador
describe('CU-15 — Crear usuario', () => {
  before(() => {
    // Crea el usuario de prueba para Investigador (reutilizado en CU-01+)
    cy.crearUsuarioViaAPI({
      username: 'inv_test01',
      email: 'inv.test01@inah.gob.mx',
      password: 'InvTest2025!',
      nombreCompleto: 'Investigador de Prueba',
      rol: 'Investigador',
    });
    cy.crearUsuarioViaAPI({
      username: 'aut_test01',
      email: 'aut.test01@inah.gob.mx',
      password: 'AutTest2025!',
      nombreCompleto: 'Autoridad de Prueba',
      rol: 'AutoridadIndigena',
    });
  });

  beforeEach(() => {
    cy.loginComoAdmin();
    cy.visit('/usuarios/nuevo');
  });

  it('muestra el formulario de creación de usuario', () => {
    cy.contains('Crear Usuario').should('be.visible');
    cy.get('input[placeholder*="usuario"]').should('exist');
    cy.get('input[type="email"]').should('exist');
    cy.get('input[type="password"]').should('exist');
  });

  it('crea un nuevo usuario Investigador correctamente', () => {
    const timestamp = Date.now();
    cy.get('input[placeholder*="usuario"]').type(`inv_cu15_${timestamp}`);
    cy.get('input[placeholder*="Nombre completo"]').type('Inv Prueba CU15');
    cy.get('input[type="email"]').type(`inv.cu15.${timestamp}@inah.gob.mx`);
    cy.get('select').select('Investigador');
    cy.get('input[type="password"]').type('Prueba2025!');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/usuarios');
    cy.contains('Inv Prueba CU15').should('be.visible');
  });

  it('muestra error si el username ya existe', () => {
    cy.get('input[placeholder*="usuario"]').type('admin');
    cy.get('input[placeholder*="Nombre completo"]').type('Duplicado');
    cy.get('input[type="email"]').type('dup@inah.gob.mx');
    cy.get('select').select('Investigador');
    cy.get('input[type="password"]').type('Test2025!');
    cy.get('button[type="submit"]').click();
    cy.contains('Error al guardar').should('be.visible');
  });

  it('muestra error si faltan campos obligatorios', () => {
    cy.get('button[type="submit"]').click();
    // El browser valida los campos required antes de enviar
    cy.url().should('include', '/nuevo');
  });
});
