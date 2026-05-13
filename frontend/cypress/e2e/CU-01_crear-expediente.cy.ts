// CU-01 — Crear nuevo registro de espacio sagrado
// Actor: Investigador (SOLO Investigador — Administrador NO puede)
describe('CU-01 — Crear nuevo registro', () => {
  beforeEach(() => {
    cy.loginComoInvestigador();
  });

  it('el botón "Nuevo Registro" está disponible para Investigador', () => {
    cy.visit('/expedientes');
    cy.contains('Nuevo Registro').should('be.visible');
  });

  it('navega al formulario de registro al hacer clic en Nuevo Registro', () => {
    cy.visit('/expedientes');
    cy.contains('Nuevo Registro').click();
    cy.url().should('include', '/expedientes/nuevo');
    cy.contains('Sección 1').should('be.visible');
  });

  it('crea un expediente con los tres campos obligatorios y retorna folio', () => {
    cy.visit('/expedientes/nuevo');
    cy.get('input[placeholder*="Pueblo Originario"]').type('Wixárika');
    cy.get('input[placeholder*="Comunidad"]').type('Tateikie');
    cy.get('input[placeholder*="Nombre del Lugar"]').type('Cerro sagrado de prueba CU01');
    cy.get('input[type="date"]').type('2025-03-15');
    cy.contains('Siguiente Sección').click();
    // Después de crear, avanza al paso 2
    cy.contains('Sección').should('be.visible');
  });

  it('muestra error si faltan campos obligatorios (comunidad vacía)', () => {
    cy.visit('/expedientes/nuevo');
    cy.get('input[placeholder*="Nombre del Lugar"]').type('Lugar sin comunidad');
    cy.contains('Siguiente Sección').click();
    // El browser valida campos required
    cy.url().should('include', '/expedientes/nuevo');
  });

  it('el nuevo expediente aparece en la lista de expedientes', () => {
    cy.visit('/expedientes');
    cy.contains('Cerro sagrado de prueba CU01').should('be.visible');
  });

  it('el expediente se crea con estado Borrador', () => {
    cy.visit('/expedientes');
    cy.contains('Cerro sagrado de prueba CU01')
      .parents('tr')
      .contains('Borrador')
      .should('be.visible');
  });
});
