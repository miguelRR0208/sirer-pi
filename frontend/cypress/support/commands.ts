// Comandos reutilizables para las pruebas de usuario SIRER-PI

declare global {
  namespace Cypress {
    interface Chainable {
      login(username: string, password: string): Chainable<void>;
      loginComoAdmin(): Chainable<void>;
      loginComoInvestigador(): Chainable<void>;
      loginComoAutoridad(): Chainable<void>;
      cerrarSesion(): Chainable<void>;
      crearUsuarioViaAPI(datos: {
        username: string;
        email: string;
        password: string;
        nombreCompleto: string;
        rol: string;
      }): Chainable<void>;
    }
  }
}

// Realiza login via UI en la página de login
Cypress.Commands.add('login', (username: string, password: string) => {
  cy.visit('/');
  cy.get('input[autocomplete="username"]').clear().type(username);
  cy.get('input[type="password"]').clear().type(password);
  cy.get('button[type="submit"]').click();
  cy.url().should('include', '/dashboard');
});

// Login rápido via API (token directo, sin pasar por la UI)
function loginApi(username: string, password: string): void {
  cy.request('POST', '/api/auth/login', { username, password }).then((resp) => {
    window.localStorage.setItem('access_token', resp.body.accessToken);
  });
}

Cypress.Commands.add('loginComoAdmin', () => {
  loginApi('admin', 'Admin2025!');
  cy.visit('/dashboard');
});

Cypress.Commands.add('loginComoInvestigador', () => {
  cy.fixture('usuarios').then((u) => {
    loginApi(u.investigador.username, u.investigador.password);
    cy.visit('/dashboard');
  });
});

Cypress.Commands.add('loginComoAutoridad', () => {
  cy.fixture('usuarios').then((u) => {
    loginApi(u.autoridad.username, u.autoridad.password);
    cy.visit('/dashboard');
  });
});

Cypress.Commands.add('cerrarSesion', () => {
  cy.contains('button', 'Cerrar sesión').click({ force: true });
  cy.url().should('include', '/login');
});

// Crea un usuario via API usando el token de admin (para setup de pruebas)
Cypress.Commands.add('crearUsuarioViaAPI', (datos) => {
  cy.request('POST', '/api/auth/login', { username: 'admin', password: 'Admin2025!' }).then((resp) => {
    cy.request({
      method: 'POST',
      url: '/api/usuarios',
      headers: { Authorization: `Bearer ${resp.body.accessToken}` },
      body: datos,
      failOnStatusCode: false,
    });
  });
});

export {};
