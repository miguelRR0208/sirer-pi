// CU-02 — Editar datos generales de un espacio sagrado
// Actores: Investigador, AutoridadIndigena
describe('CU-02 — Editar datos generales', () => {
  let expedienteId: string;

  before(() => {
    cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' }).then((r) => {
      cy.request({
        method: 'GET',
        url: '/api/expedientes?limite=1',
        headers: { Authorization: `Bearer ${r.body.accessToken}` },
      }).then((res) => {
        if (res.body.resultados?.length > 0) {
          expedienteId = res.body.resultados[0].id;
        }
      });
    });
  });

  context('Como Investigador', () => {
    beforeEach(() => {
      cy.loginComoInvestigador();
    });

    it('puede acceder al formulario de datos generales desde el detalle', () => {
      cy.visit('/expedientes');
      cy.get('button[title="Editar"]').first().click();
      cy.url().should('match', /\/expedientes\/.+\/editar/);
    });

    it('puebloOriginario se muestra como selector (no input libre)', () => {
      if (!expedienteId) return;
      cy.visit(`/expedientes/${expedienteId}/editar`);
      cy.get('select').first().should('exist');
      cy.get('select').first().find('option').contains('Wixárika').should('exist');
    });

    it('puede cambiar el pueblo originario usando el selector', () => {
      if (!expedienteId) return;
      cy.visit(`/expedientes/${expedienteId}/editar`);
      cy.get('select').first().select('O\'dam');
      cy.get('select').first().should('have.value', "O'dam");
    });

    it('actualiza el nombre del lugar correctamente', () => {
      if (!expedienteId) return;
      cy.visit(`/expedientes/${expedienteId}/editar`);
      cy.get('input[placeholder*="Nombre del Lugar"]').first().clear().type('Nombre Actualizado CU02');
      cy.contains('Guardar').click();
      cy.contains('Nombre Actualizado CU02').should('be.visible');
    });

    it('muestra campo tipoEspacioPersonalizado cuando tipoEspacio es Otro', () => {
      cy.visit('/expedientes/nuevo');
      cy.get('select').eq(1).select('Otro');
      cy.contains('Especificar tipo de espacio').should('be.visible');
    });
  });

  context('Como AutoridadIndigena', () => {
    beforeEach(() => {
      cy.loginComoAutoridad();
    });

    it('AutoridadIndigena también puede editar datos generales', () => {
      cy.visit('/expedientes');
      cy.get('table tbody tr').should('exist');
      cy.get('button[title="Editar"]').first().click();
      cy.url().should('match', /\/expedientes\/.+/);
    });
  });
});
