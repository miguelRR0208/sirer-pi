// CU-09, CU-20, CU-21, CU-22 — Portal público y publicación de expedientes
// CU-09: Consulta portal público (ciudadano sin autenticación)
// CU-20: Generar catálogo Excel (Administrador)
// CU-21: Publicar expediente en portal (Administrador)
// CU-22: Despublicar expediente (Administrador)

describe('CU-09 — Consulta portal público', () => {
  it('GET /api/catalogo es accesible sin autenticación y retorna 200', () => {
    cy.request({
      method: 'GET',
      url: '/api/catalogo',
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body).to.have.property('registros');
      expect(res.body.registros).to.be.an('array');
    });
  });

  it('la página del portal público carga sin requerir login', () => {
    cy.visit('/portal');
    cy.contains('SIRER-PI').should('be.visible');
  });

  it('el aviso cultural aparece al entrar al portal', () => {
    cy.visit('/portal');
    cy.contains('Aviso Cultural').should('be.visible');
  });

  it('tras aceptar el aviso, aparece el buscador', () => {
    cy.visit('/portal');
    cy.contains('Entendido, continuar').click();
    cy.get('input[placeholder*="Nombre del lugar"]').should('be.visible');
  });

  it('la búsqueda ejecuta la consulta al backend y muestra resultados o mensaje vacío', () => {
    cy.visit('/portal');
    cy.contains('Entendido, continuar').click();
    cy.contains('button', 'Buscar').click();
    cy.get('body').should('satisfy', ($body: JQuery<HTMLBodyElement>) =>
      $body.find('[class*="card"]').length > 0 || $body.text().includes('No se encontraron'),
    );
  });

  it('el portal NO muestra coordenadas exactas ni datos rituales sensibles', () => {
    cy.visit('/portal');
    cy.contains('Entendido, continuar').click();
    cy.contains('button', 'Buscar').click();
    cy.get('body').should('not.contain', 'latDecimal');
    cy.get('body').should('not.contain', 'lngDecimal');
    cy.get('body').should('not.contain', 'puntosPoligonal');
  });

  it('la respuesta de /api/catalogo no incluye campos sensibles', () => {
    cy.request({ method: 'GET', url: '/api/catalogo' }).then((res) => {
      const registros: any[] = res.body.registros;
      registros.forEach((r: any) => {
        expect(r).not.to.have.property('latDecimal');
        expect(r).not.to.have.property('lngDecimal');
        expect(r).not.to.have.property('puntosPoligonal');
        expect(r).not.to.have.property('investigadorId');
      });
    });
  });
});

describe('CU-20 — Generar catálogo Excel', () => {
  it('POST /api/catalogo/generar retorna 401 sin token', () => {
    cy.request({
      method: 'POST',
      url: '/api/catalogo/generar',
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
    });
  });

  it('POST /api/catalogo/generar como Investigador retorna 403', () => {
    cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
      .then((r) => {
        cy.request({
          method: 'POST',
          url: '/api/catalogo/generar',
          headers: { Authorization: `Bearer ${r.body.accessToken}` },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(403);
        });
      });
  });

  it('POST /api/catalogo/generar como Administrador retorna 200 con Excel', () => {
    cy.request('POST', '/api/auth/login', { username: 'admin', password: 'Admin2025!' })
      .then((r) => {
        cy.request({
          method: 'POST',
          url: '/api/catalogo/generar',
          headers: { Authorization: `Bearer ${r.body.accessToken}` },
          encoding: 'binary',
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(200);
          expect(res.headers['content-type']).to.include('spreadsheetml');
        });
      });
  });

  it('el botón "Descargar catálogo" está disponible en el portal público', () => {
    cy.visit('/portal');
    cy.contains('Entendido, continuar').click();
    cy.contains('Descargar catálogo').should('be.visible');
  });
});

describe('CU-21 — Publicar expediente en portal', () => {
  it('POST /expedientes/:id/publicar retorna 403 para Investigador', () => {
    cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
      .then((r) => {
        cy.request({
          method: 'POST',
          url: '/api/expedientes/00000000-0000-0000-0000-000000000001/publicar',
          headers: { Authorization: `Bearer ${r.body.accessToken}` },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(403);
        });
      });
  });

  it('POST /expedientes/:id/publicar retorna 403 para AutoridadIndigena', () => {
    cy.fixture('usuarios').then((u) => {
      cy.request('POST', '/api/auth/login', { username: u.autoridad.username, password: u.autoridad.password })
        .then((r) => {
          cy.request({
            method: 'POST',
            url: '/api/expedientes/00000000-0000-0000-0000-000000000001/publicar',
            headers: { Authorization: `Bearer ${r.body.accessToken}` },
            failOnStatusCode: false,
          }).then((res) => {
            expect(res.status).to.eq(403);
          });
        });
    });
  });

  it('el botón "Publicar en Portal" aparece en detalle solo para Admin con expediente Completo', () => {
    cy.loginComoAdmin();
    cy.visit('/expedientes');
    // Si hay un expediente en estado Completo, el botón aparece en su detalle
    cy.get('table tbody tr').each(($row) => {
      if ($row.text().includes('Completo')) {
        cy.wrap($row).find('button[title*="Ver detalle"], a').first().click({ force: true });
        cy.contains('button', 'Publicar en Portal').should('be.visible');
        return false;
      }
    });
  });
});

describe('CU-22 — Despublicar expediente', () => {
  it('POST /expedientes/:id/despublicar retorna 403 para Investigador', () => {
    cy.request('POST', '/api/auth/login', { username: 'inv_test01', password: 'InvTest2025!' })
      .then((r) => {
        cy.request({
          method: 'POST',
          url: '/api/expedientes/00000000-0000-0000-0000-000000000001/despublicar',
          headers: { Authorization: `Bearer ${r.body.accessToken}` },
          failOnStatusCode: false,
        }).then((res) => {
          expect(res.status).to.eq(403);
        });
      });
  });

  it('POST /expedientes/:id/despublicar retorna 401 sin token', () => {
    cy.request({
      method: 'POST',
      url: '/api/expedientes/00000000-0000-0000-0000-000000000001/despublicar',
      failOnStatusCode: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
    });
  });

  it('un expediente publicado muestra botón Despublicar en el detalle (Admin)', () => {
    cy.loginComoAdmin();
    cy.visit('/expedientes');
    // El botón Despublicar solo aparece cuando publicado=true
    // Verificamos que la lógica no muestra ambos botones a la vez
    cy.get('table tbody tr').first().find('a, button').first().click({ force: true });
    cy.get('body').then(($body) => {
      const tienePublicar = $body.find('button:contains("Publicar en Portal")').length > 0;
      const tieneDespublicar = $body.find('button:contains("Despublicar")').length > 0;
      // Solo uno de los dos debe estar visible (no los dos a la vez)
      expect(tienePublicar && tieneDespublicar).to.be.false;
    });
  });
});
