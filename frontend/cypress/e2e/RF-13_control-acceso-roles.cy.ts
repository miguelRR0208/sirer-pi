// RF-13 — Control de acceso por roles
// Verifica que cada actor puede y NO puede ejecutar las acciones del otro rol
describe('RF-13 — Control de acceso por roles (RBAC)', () => {
  // ─── Administrador NO puede crear expedientes (CU-01: Investigador y AutoridadIndigena)
  describe('Administrador — acciones NO permitidas', () => {
    beforeEach(() => {
      cy.loginComoAdmin();
    });

    it('API POST /expedientes retorna 403 para Administrador', () => {
      cy.request('POST', '/api/auth/login', { username: 'admin', password: 'Admin2025!' })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/expedientes',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            body: { puebloOriginario: 'Test', comunidad: 'Test', nombreLugar: 'Test' },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });

    it('API PATCH /expedientes/:id/datos-generales retorna 403 para Administrador', () => {
      cy.request('POST', '/api/auth/login', { username: 'admin', password: 'Admin2025!' })
        .then((r) => {
          cy.request({
            method: 'PATCH',
            url: '/api/expedientes/00000000-0000-0000-0000-000000000001/datos-generales',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            body: { nombreLugar: 'Hack' },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });

    it('API PATCH /expedientes/:id (CU-11) retorna 403 para Administrador', () => {
      cy.request('POST', '/api/auth/login', { username: 'admin', password: 'Admin2025!' })
        .then((r) => {
          cy.request({
            method: 'PATCH',
            url: '/api/expedientes/00000000-0000-0000-0000-000000000001',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            body: { seccion: 'datosGenerales', datos: {} },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });
  });

  // ─── AutoridadIndigena SÍ puede crear expedientes (mismos permisos que Investigador en CU-01)
  describe('AutoridadIndigena — acciones permitidas', () => {
    it('API POST /expedientes retorna 2xx para AutoridadIndigena', () => {
      cy.fixture('usuarios').then((u) => {
        cy.request('POST', '/api/auth/login', { username: u.autoridad.username, password: u.autoridad.password })
          .then((r) => {
            cy.request({
              method: 'POST',
              url: '/api/expedientes',
              headers: { Authorization: `Bearer ${r.body.accessToken}` },
              body: { puebloOriginario: 'Wixárika', comunidad: 'Test', nombreLugar: 'Test RF13 Autoridad' },
              failOnStatusCode: false,
            }).then((res) => {
              expect(res.status).to.be.oneOf([200, 201]);
            });
          });
      });
    });
  });

  // ─── Investigador NO puede gestionar usuarios (CU-15/16/17 son solo Admin)
  describe('Investigador — acciones NO permitidas', () => {
    it('API POST /usuarios retorna 403 para Investigador', () => {
      cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/usuarios',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            body: { username: 'hack', email: 'h@h.com', password: 'x', nombreCompleto: 'X', rol: 'Investigador' },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });

    it('API PATCH /usuarios/:id/baja retorna 403 para Investigador', () => {
      cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
        .then((r) => {
          cy.request({
            method: 'PATCH',
            url: '/api/usuarios/00000000-0000-0000-0000-000000000001/baja',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });
  });

  // ─── Acceso sin token retorna 401 en rutas protegidas
  describe('Sin autenticación — rutas protegidas retornan 401', () => {
    it('GET /api/expedientes sin token retorna 401', () => {
      cy.request({ method: 'GET', url: '/api/expedientes', failOnStatusCode: false })
        .its('status').should('eq', 401);
    });

    it('GET /api/usuarios sin token retorna 401', () => {
      cy.request({ method: 'GET', url: '/api/usuarios', failOnStatusCode: false })
        .its('status').should('eq', 401);
    });
  });
});
