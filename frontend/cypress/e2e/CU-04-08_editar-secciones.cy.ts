// CU-04 al CU-08 — Editar secciones del expediente
// Actores: Investigador, AutoridadIndigena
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
      cy.get('textarea[placeholder*="historia oral"]').should('exist');
    });

    it('la sección incluye tabla de informantes con botón Agregar', () => {
      cy.contains('Historia').click({ force: true });
      cy.contains('Informantes').should('be.visible');
      cy.contains('button', 'Agregar').first().should('be.visible');
    });

    it('puede agregar un informante con nombre, procedencia y cargo', () => {
      cy.contains('Historia').click({ force: true });
      cy.get('input[placeholder="Nombre del informante"]').first().type('Don Lucio Ríos');
      cy.get('input[placeholder="Procedencia"]').first().type('Jalisco');
      cy.get('input[placeholder="Cargo / Rol"]').first().type("mara'akame");
    });

    it('la sección incluye selector de tipo de ritual', () => {
      cy.contains('Historia').click({ force: true });
      cy.contains('Rituales Asociados').should('be.visible');
      // Scopear el click al card de Rituales para evitar hacer click en el botón de Informantes
      cy.contains('h3', 'Rituales Asociados').closest('.card').contains('button', 'Agregar').click();
      cy.contains('h3', 'Rituales Asociados').closest('.card').find('select').should('exist');
    });

    it('permite adjuntar archivos de audio y video directamente en la sección', () => {
      cy.contains('Historia').click({ force: true });
      cy.contains('Archivos de Audio y Video').should('be.visible');
      cy.get('input[type="file"][accept*="audio"]').should('exist');
    });
  });

  describe('CU-05 — Editar elementos físicos', () => {
    it('muestra la sección de Elementos en el formulario', () => {
      cy.contains('Elementos').should('be.visible');
    });

    it('el campo Tipo es un selector (Natural / Natural transformado)', () => {
      cy.contains('Elementos').click({ force: true });
      cy.get('tbody tr').first().find('select').first().within(() => {
        cy.get('option').contains('Natural').should('exist');
        cy.get('option').contains('Natural transformado').should('exist');
      });
    });

    it('el campo Forma es un selector con 19 opciones', () => {
      cy.contains('Elementos').click({ force: true });
      cy.get('tbody tr').first().find('select').eq(1).find('option')
        .should('have.length.gte', 19);
    });

    it('Forma incluye las formas del catálogo', () => {
      cy.contains('Elementos').click({ force: true });
      cy.get('tbody tr').first().find('select').eq(1).within(() => {
        cy.get('option').contains('Montaña').should('exist');
        cy.get('option').contains('Cueva').should('exist');
        cy.get('option').contains('Río').should('exist');
        cy.get('option').contains('Otro').should('exist');
      });
    });

    it('permite adjuntar foto o croquis en la sección de elementos', () => {
      cy.contains('Elementos').click({ force: true });
      cy.contains('Croquis o Fotografía').should('be.visible');
      cy.get('input[type="file"]').should('exist');
    });

    it('puede agregar una fila de elemento con tipo y forma válidos', () => {
      cy.contains('Elementos').click({ force: true });
      cy.get('tbody tr').first().find('select').eq(0).select('Natural');
      cy.get('tbody tr').first().find('select').eq(1).select('Cueva');
      cy.get('tbody tr').first().find('input').eq(0).type('Morada de Tatewari');
    });
  });

  describe('CU-06 — Editar conservación y riesgos', () => {
    it('muestra la sección de Conservación en el formulario', () => {
      cy.contains('Conserv').should('be.visible');
    });

    it('tiene campos para daños y riesgos humanos y naturales', () => {
      cy.contains('Conserv').click({ force: true });
      cy.contains('Daños Humanos').should('be.visible');
      cy.contains('Daños Naturales').should('be.visible');
      cy.contains('Riesgos Humanos').should('be.visible');
      cy.contains('Riesgos Naturales').should('be.visible');
    });

    it('permite adjuntar evidencias fotográficas directamente en la sección', () => {
      cy.contains('Conserv').click({ force: true });
      cy.contains('Evidencias Fotográficas').should('be.visible');
      cy.get('input[type="file"][accept="image/*"]').should('exist');
    });
  });

  describe('CU-07 — Editar datos técnicos', () => {
    it('muestra la sección de Técnicos en el formulario', () => {
      cy.contains('Técnicos').should('be.visible');
    });

    it('tiene campo de fecha de levantamiento y horas de inicio/fin', () => {
      cy.contains('Técnicos').click({ force: true });
      cy.get('input[type="date"]').should('exist');
      cy.get('input[type="time"]').should('have.length.gte', 2);
    });
  });

  describe('CU-08 — Editar aval comunitario', () => {
    it('el aval comunitario está en la sección de Técnicos', () => {
      cy.contains('Técnicos').click({ force: true });
      cy.contains('Aval Comunitario').should('be.visible');
    });

    it('tiene campo para la autoridad local que avala', () => {
      cy.contains('Técnicos').click({ force: true });
      cy.contains('Nombre de la autoridad local').should('be.visible');
    });
  });
});
