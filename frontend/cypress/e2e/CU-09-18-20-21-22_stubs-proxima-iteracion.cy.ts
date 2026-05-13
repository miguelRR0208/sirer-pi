// CU-09, CU-18, CU-20, CU-21, CU-22 — Funcionalidades deshabilitadas (próxima iteración)
// Verifica que el sistema muestra el banner correcto y retorna 501
describe('CU-09/18/20/21/22 — Stubs: próxima iteración', () => {
  context('Como Investigador (CU-18, CU-20, CU-21, CU-22)', () => {
    beforeEach(() => {
      cy.loginComoInvestigador();
    });

    it('CU-18: la sección Multimedia muestra banner de próxima iteración', () => {
      cy.visit('/expedientes');
      cy.get('button[title="Ver detalle"]').first().click();
      cy.contains('Multimedia').click({ force: true });
      cy.contains('próxima iteración').should('be.visible');
    });

    it('CU-20: la API de generar catálogo retorna 501', () => {
      cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/catalogo/generar',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(501);
          });
        });
    });

    it('CU-21: la API de publicar retorna 501', () => {
      cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/expedientes/00000000-0000-0000-0000-000000000001/publicar',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(501);
          });
        });
    });

    it('CU-22: la API de despublicar retorna 501', () => {
      cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/expedientes/00000000-0000-0000-0000-000000000001/despublicar',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(501);
          });
        });
    });
  });

  context('CU-09: Portal público (Ciudadano)', () => {
    it('CU-09: la API del catálogo público retorna 501', () => {
      cy.request({
        method: 'GET',
        url: '/api/catalogo',
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(501);
      });
    });

    it('CU-09: la página del catálogo público muestra banner de próxima iteración', () => {
      cy.visit('/catalogo');
      cy.contains('próxima iteración').should('be.visible');
    });
  });

  context('CU-18: Admin NO puede cargar multimedia (RF-13)', () => {
    it('la API de multimedia retorna 403 para Administrador', () => {
      cy.request('POST', '/api/auth/login', { username: 'admin', password: 'Admin2025!' })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/expedientes/00000000-0000-0000-0000-000000000001/multimedia',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });
  });
});
