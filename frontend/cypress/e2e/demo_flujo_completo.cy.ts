// Demo visual del flujo completo de SIRER-PI
// Ejecutar con: npx cypress run --headed --no-exit --spec "cypress/e2e/demo_flujo_completo.cy.ts"

const W = 600;       // pausa entre pasos principales (ms)
const WS = 350;      // pausa corta entre acciones menores (ms)
const TD = 45;       // retardo por tecla al escribir (ms)

// PDF mínimo válido codificado en base64
const PDF_B64 =
  'JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIg' +
  'MCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2Jq' +
  'PDwvVHlwZS9QYWdlL01lZGlhQm94WzAgMCAzIDNdPj5lbmRvYmoKeHJlZgowIDQKMDAwMDAw' +
  'MDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAK' +
  'MDAwMDAwMDExNSAwMDAwMCBuIAp0cmFpbGVyPDwvU2l6ZSA0L1Jvb3QgMSAwIFI+PgpzdGFy' +
  'dHhyZWYKMTkwCiUlRU9G';

function loginUI(username: string, password: string) {
  cy.visit('/login');
  cy.wait(WS);
  cy.get('input[autocomplete="username"]').clear().type(username, { delay: TD });
  cy.get('input[type="password"]').clear().type(password, { delay: TD });
  cy.wait(WS);
  cy.get('button[type="submit"]').click();
  cy.url().should('include', '/dashboard');
  cy.wait(W);
}

function cerrarSesion() {
  cy.contains('button', 'Cerrar sesión').click({ force: true });
  cy.url().should('include', '/login');
  cy.wait(W);
}

function subirPDF(nombreArchivo: string) {
  cy.get('input[type="file"]').selectFile(
    {
      contents: Cypress.Buffer.from(PDF_B64, 'base64'),
      fileName: nombreArchivo,
      mimeType: 'application/pdf',
    },
    { force: true },
  );
  cy.wait(WS);
}

describe('SIRER-PI — Demo Flujo Completo', () => {
  it('recorre el flujo completo del sistema de forma observable', () => {
    // ─── 1. ADMIN: crear investigador y autoridad indígena ─────────────────
    loginUI('admin', 'Admin2025!');

    cy.visit('/usuarios');
    cy.wait(W);

    // Crear investigador
    cy.contains('Crear usuario').click();
    cy.wait(WS);
    cy.get('input[placeholder="usuario.apellido"]').type('inv.demo01', { delay: TD });
    cy.get('input[placeholder="Nombre completo"]').type('Investigador Demo', { delay: TD });
    cy.get('input[type="email"]').type('inv.demo01@inah.gob.mx', { delay: TD });
    cy.get('select').select('Investigador');
    cy.get('input[type="password"]').type('Demo2025!', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Crear usuario').click();
    cy.url().should('include', '/usuarios');
    cy.wait(W);

    // Crear autoridad indígena
    cy.contains('Crear usuario').click();
    cy.wait(WS);
    cy.get('input[placeholder="usuario.apellido"]').type('aut.demo01', { delay: TD });
    cy.get('input[placeholder="Nombre completo"]').type('Autoridad Demo', { delay: TD });
    cy.get('input[type="email"]').type('aut.demo01@inah.gob.mx', { delay: TD });
    cy.get('select').select('AutoridadIndigena');
    cy.get('input[type="password"]').type('Demo2025!', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Crear usuario').click();
    cy.url().should('include', '/usuarios');
    cy.wait(W);

    cerrarSesion();

    // ─── 2. INVESTIGADOR: crear expediente con todas las secciones ─────────
    loginUI('inv.demo01', 'Demo2025!');

    cy.visit('/expedientes');
    cy.wait(W);
    cy.contains('Nuevo Registro').click();
    cy.url().should('include', '/expedientes/nuevo');
    cy.wait(W);

    // Sección 1 — Datos Generales
    cy.get('input[placeholder="Pueblo Originario"]').type('Wixárika', { delay: TD });
    cy.get('input[placeholder="Comunidad"]').type('San Andrés Cohamiata', { delay: TD });
    cy.get('input[type="date"]').first().type('2025-03-15');
    cy.get('input[placeholder="Nombre del Lugar"]').type('Cerro Quemado — Wirikuta', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente Sección').click();
    cy.wait(W);

    // Sección 2 — Ubicación Geográfica
    cy.get('input[placeholder="Municipio"]').type('Catorce', { delay: TD });
    cy.get('input[placeholder="Estado"]').type('San Luis Potosí', { delay: TD });
    cy.get('input[placeholder="Latitud"]').type('23.8167', { delay: TD });
    cy.get('input[placeholder="Longitud"]').type('-100.9833', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Historia').click();
    cy.wait(W);

    // Sección 3 — Historia Oral y Rituales
    cy.get('textarea[placeholder="Describe la historia oral del lugar sagrado..."]').type(
      'Lugar sagrado del pueblo wixárika, destino principal del peregrinaje anual en búsqueda del peyote sagrado. Considerado el corazón del mundo.',
      { delay: TD },
    );
    cy.get('input[placeholder="Nombre del informante"]').type('Don Lucio Ríos Morales', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Elementos').click();
    cy.wait(W);

    // Sección 4 — Elementos Naturales
    cy.get('tbody tr').first().find('input').eq(0).type('Roca sagrada', { delay: TD });
    cy.get('tbody tr').first().find('input').eq(1).type('Cilíndrica', { delay: TD });
    cy.get('tbody tr').first().find('input').eq(3).type('Ofrenda y peregrinaje', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente Conservación').click();
    cy.wait(W);

    // Sección 5 — Conservación y Riesgos
    cy.get('textarea[placeholder="Construcciones ilegales, turismo masivo, extracción..."]').type(
      'Turismo masivo no regulado y extracción ilegal de peyote.', { delay: TD },
    );
    cy.get('textarea[placeholder="Incendios, sequía, inundaciones..."]').type(
      'Erosión por vientos y sequía estacional.', { delay: TD },
    );
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Técnicos').click();
    cy.wait(W);

    // Sección 6 — Datos Técnicos y Aval Comunitario
    cy.get('input[type="date"]').first().type('2025-03-15');
    cy.get('input[type="time"]').first().type('09:00');
    cy.get('input[type="time"]').last().type('14:00');
    cy.get('input[type="number"]').eq(0).type('24', { delay: TD });
    cy.get('input[type="number"]').eq(1).type('3', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Multimedia').click();
    cy.wait(W);

    // Sección 7 — Multimedia (próxima iteración, solo pasar)
    cy.contains('Carga de archivos multimedia').should('be.visible');
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Ficha PDF').click();
    cy.wait(W);

    // Sección 8 — Ficha Técnica: subir PDF y finalizar
    subirPDF('ficha-tecnica-demo.pdf');
    cy.contains('ficha-tecnica-demo.pdf').should('be.visible');
    cy.wait(WS);
    cy.contains('button', 'Finalizar Registro').click();
    cy.wait(W * 2);

    // Expediente creado y en detalle
    cy.url().should('match', /\/expedientes\/[a-z0-9-]+$/);
    cy.contains('Cerro Quemado').should('be.visible');
    cy.wait(W);

    cerrarSesion();

    // ─── 3. AUTORIDAD INDÍGENA: explorar expediente ────────────────────────
    loginUI('aut.demo01', 'Demo2025!');

    cy.visit('/expedientes');
    cy.wait(W);
    cy.contains('Cerro Quemado').parents('tr').find('button[title="Ver detalle"]').click();
    cy.wait(W);

    // Navegar por las pestañas del expediente
    cy.contains('button', 'Ubicación').click();
    cy.wait(WS);
    cy.contains('button', 'Historia Oral').click();
    cy.wait(WS);
    cy.contains('button', 'Conservación').click();
    cy.wait(WS);
    cy.contains('button', 'Datos Generales').click();
    cy.wait(W);

    cerrarSesion();

    // ─── 4. ADMIN: regresar expediente a borrador ──────────────────────────
    loginUI('admin', 'Admin2025!');

    cy.visit('/expedientes');
    cy.wait(W);
    cy.contains('Cerro Quemado').parents('tr').find('button[title="Ver detalle"]').click();
    cy.wait(W);

    // El botón "Regresar a Borrador" solo aparece cuando estado === 'Completo'
    cy.contains('button', 'Regresar a Borrador').click();
    cy.wait(W * 2);
    cy.contains('Borrador').should('be.visible');
    cy.wait(W);

    cerrarSesion();

    // ─── 5. INVESTIGADOR: editar y completar de nuevo ─────────────────────
    loginUI('inv.demo01', 'Demo2025!');

    cy.visit('/expedientes');
    cy.wait(W);
    cy.contains('Cerro Quemado').parents('tr').find('button[title="Editar"]').click();
    cy.url().should('include', '/editar');
    cy.wait(W);

    // Editar alias en sección 1 y avanzar al stepper directamente a Ficha PDF
    cy.get('input[placeholder="Alias / Otros Nombres del Lugar"]').type('Wirikuta', { delay: TD });
    cy.wait(WS);

    // Navegar directo a sección 8 via stepper
    cy.contains('.stepper-step', 'Ficha PDF').click();
    cy.wait(W);

    // Subir nueva ficha y finalizar
    subirPDF('ficha-tecnica-final.pdf');
    cy.contains('ficha-tecnica-final.pdf').should('be.visible');
    cy.wait(WS);
    cy.contains('button', 'Finalizar Registro').click();
    cy.wait(W * 2);

    cy.url().should('match', /\/expedientes\/[a-z0-9-]+$/);
    cy.contains('Cerro Quemado').should('be.visible');
    cy.wait(W);

    cerrarSesion();
  });
});
