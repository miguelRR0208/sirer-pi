// CU-03 — Editar ubicación geográfica
// Actores: Investigador, AutoridadIndigena
describe('CU-03 — Editar ubicación geográfica', () => {
  beforeEach(() => {
    cy.loginComoInvestigador();
    cy.visit('/expedientes');
  });

  it('puede navegar a la sección de ubicación en el wizard', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').should('be.visible');
    cy.contains('Ubicación').click();
    cy.url().should('match', /\/expedientes\/.+\/editar/);
  });

  it('Estado y Municipio son selectores de catálogo (no inputs libres)', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    // El primer select de la sección es Estado
    cy.contains('label', 'Estado').parent().find('select').should('exist');
    cy.contains('label', 'Municipio').parent().find('select').should('exist');
  });

  it('el selector de Estado contiene los 32 estados de México', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.contains('label', 'Estado').parent().find('select option')
      .should('have.length.gte', 32);
  });

  it('Municipio se habilita al seleccionar un Estado', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.contains('label', 'Estado').parent().find('select').select('Jalisco');
    cy.contains('label', 'Municipio').parent().find('select').should('not.be.disabled');
    cy.contains('label', 'Municipio').parent().find('select option').should('have.length.greaterThan', 1);
  });

  it('el mapa interactivo Leaflet está presente', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.get('.leaflet-container').should('exist');
  });

  it('el campo UTM está disponible en la sección de ubicación', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.get('input[placeholder*="UTM"]').should('exist');
  });

  it('el selector tipoPropiedad contiene las opciones correctas', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.contains('label', 'Tipo de Propiedad').parent().find('select').within(() => {
      cy.get('option').contains('Ejidal').should('exist');
      cy.get('option').contains('Comunal').should('exist');
      cy.get('option').contains('Federal').should('exist');
    });
  });

  it('el selector tipoGeorreferencia permite elegir punto, línea o polígono', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.contains('label', 'Tipo de Georreferencia').parent().find('select').within(() => {
      cy.get('option[value="punto"]').should('exist');
      cy.get('option[value="linea"]').should('exist');
      cy.get('option[value="poligono"]').should('exist');
    });
  });

  it('tabla de puntos poligonales aparece cuando tipoGeorreferencia es polígono', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.contains('label', 'Tipo de Georreferencia').parent().find('select').select('poligono');
    cy.contains('Agregar punto').should('be.visible');
    cy.contains('Agregar punto').click();
    cy.get('input[placeholder="Punto de referencia"]').should('exist');
  });

  it('hacer clic en el mapa actualiza los campos de latitud y longitud', () => {
    cy.get('button[title="Editar"]').first().click();
    cy.contains('Ubicación').click({ force: true });
    cy.get('.leaflet-container').click(150, 150);
    cy.get('input[placeholder="Latitud"]').should('not.have.value', '');
  });
});
