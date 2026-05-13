// CU-04 al CU-08 — Editar secciones del expediente
// Actor: Investigador / Autoridad Indígena
// CU-04: Historia oral, CU-05: Elementos físicos, CU-06: Conservación,
// CU-07: Datos técnicos, CU-08: Aval comunitario
describe('CU-04 al CU-08 — Editar secciones del expediente', () => {
  beforeEach(() => {
    cy.loginComoInvestigador();
    cy.visit('/expedientes');
    cy.get('button[title="Editar"]').first().click();
  });

  describe('CU-04 — Editar historia oral', () => {
    it('muestra la pestaña/sección de Historia Oral en el formulario', () => {
      cy.contains('Historia').should('be.visible');
    });

    it('puede navegar a la sección de historia oral', () => {
      cy.contains('Historia').click({ force: true });
      cy.get('textarea, input').should('exist');
    });
  });

  describe('CU-05 — Editar elementos físicos', () => {
    it('muestra la sección de Elementos en el formulario', () => {
      cy.contains('Elementos').should('be.visible');
    });
  });

  describe('CU-06 — Editar conservación y riesgos', () => {
    it('muestra la sección de Conservación en el formulario', () => {
      cy.contains('Conserv').should('be.visible');
    });
  });

  describe('CU-07 — Editar datos técnicos', () => {
    it('muestra la sección de Técnicos en el formulario', () => {
      cy.contains('Técnicos').should('be.visible');
    });
  });

  describe('CU-08 — Editar aval comunitario', () => {
    it('el aval comunitario es visible en el detalle del expediente', () => {
      cy.visit('/expedientes');
      cy.get('button[title="Ver detalle"]').first().click();
      cy.contains('Aval').should('be.visible');
    });
  });
});
