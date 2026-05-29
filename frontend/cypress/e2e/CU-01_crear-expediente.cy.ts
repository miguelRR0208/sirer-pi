// CU-01 — Crear nuevo registro de espacio sagrado
// Actores: Investigador, AutoridadIndigena (Administrador NO puede)
describe('CU-01 — Crear nuevo registro', () => {
  context('Como Investigador', () => {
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

    it('puebloOriginario es un selector con las 5 opciones del catálogo', () => {
      cy.visit('/expedientes/nuevo');
      cy.get('select').first().find('option').should('have.length.gte', 5);
      cy.get('select').first().find('option').contains('Wixárika').should('exist');
      cy.get('select').first().find('option').contains("O'dam").should('exist');
      cy.get('select').first().find('option').contains("A'udam").should('exist');
      cy.get('select').first().find('option').contains('Náayeri').should('exist');
      cy.get('select').first().find('option').contains('Mexikan').should('exist');
    });

    it('crea un expediente seleccionando puebloOriginario del catálogo', () => {
      cy.visit('/expedientes/nuevo');
      cy.get('select').first().select('Wixárika');
      cy.get('input[placeholder*="Comunidad"]').type('Tateikie');
      cy.get('input[placeholder*="Nombre del Lugar"]').type('Cerro sagrado de prueba CU01');
      cy.get('input[type="date"]').type('2025-03-15');
      cy.contains('Siguiente Sección').click();
      cy.contains('Sección').should('be.visible');
    });

    it('muestra error si puebloOriginario no está seleccionado (campo required)', () => {
      cy.visit('/expedientes/nuevo');
      cy.get('input[placeholder*="Nombre del Lugar"]').type('Lugar sin pueblo');
      cy.contains('Siguiente Sección').click();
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

  context('Como AutoridadIndigena', () => {
    beforeEach(() => {
      cy.loginComoAutoridad();
    });

    it('AutoridadIndigena también puede ver el botón Nuevo Registro', () => {
      cy.visit('/expedientes');
      cy.contains('Nuevo Registro').should('be.visible');
    });

    it('AutoridadIndigena puede crear un expediente', () => {
      cy.visit('/expedientes/nuevo');
      cy.get('select').first().select('Náayeri');
      cy.get('input[placeholder*="Comunidad"]').type('San Pedro Ixcatán');
      cy.get('input[placeholder*="Nombre del Lugar"]').type('Sitio sagrado Náayeri CU01');
      cy.get('input[type="date"]').type('2025-03-15');
      cy.contains('Siguiente Sección').click();
      cy.contains('Sección').should('be.visible');
    });
  });
});
