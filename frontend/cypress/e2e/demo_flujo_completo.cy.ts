// Demo visual del flujo completo de SIRER-PI
// Ejecutar con: npx cypress run --headed --no-exit --spec "cypress/e2e/demo_flujo_completo.cy.ts"

const W = 600;      // pausa entre pasos principales (ms)
const WS = 350;     // pausa corta entre acciones menores (ms)
const TD = 45;      // retardo por tecla al escribir (ms)

// PDF mínimo válido en base64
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

// tipo y forma deben ser valores válidos de TIPOS_ELEMENTO y FORMAS_ELEMENTO
function llenarElemento(fila: number, tipo: string, forma: string, descripcion: string, caracteristicas: string) {
  cy.get('tbody tr').eq(fila).find('select').eq(0).select(tipo);
  cy.get('tbody tr').eq(fila).find('select').eq(1).select(forma);
  cy.get('tbody tr').eq(fila).find('input').eq(1).clear().type(descripcion, { delay: TD });
  cy.get('tbody tr').eq(fila).find('input').eq(2).clear().type(caracteristicas, { delay: TD });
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
    cy.get('select').first().select('Wixárika');
    cy.get('input[placeholder="Nuevo Agente / Ejido / Localidad"]').type('Ejido Wirikuta', { delay: TD });
    cy.get('input[placeholder="Comunidad"]').type('San Andrés Cohamiata', { delay: TD });
    cy.get('input[placeholder="No. de Levantamiento"]').type('LEV-2025-001', { delay: TD });
    cy.get('input[type="date"]').first().type('2025-03-15');
    cy.get('select').eq(1).select('Ruta Sagrada');
    cy.get('input[placeholder="Nombre del Lugar"]').type('Cerro Quemado — Wirikuta', { delay: TD });
    cy.get('input[placeholder="Alias / Otros Nombres del Lugar"]').type('Wirikuta, Corazón del Mundo', { delay: TD });
    cy.get('textarea[placeholder="¿Cómo se llega al lugar?"]').type(
      'Desde Real de Catorce, tomar la ruta 49 dirección norte por 12 km. Camino de terracería señalizado.',
      { delay: TD },
    );
    cy.wait(WS);
    cy.contains('button', 'Siguiente Sección').click();
    cy.wait(W);

    // Sección 2 — Ubicación Geográfica
    cy.contains('label', 'Estado').parent().find('select').select('San Luis Potosí');
    cy.contains('label', 'Municipio').parent().find('select option').should('have.length.gt', 1);
    cy.contains('label', 'Municipio').parent().find('select').select('Catorce');
    cy.get('input[placeholder="Localidad o comunidad"]').type('Ejido Wirikuta', { delay: TD });
    cy.contains('label', 'Tipo de Propiedad').parent().find('select').select('ejidal');
    cy.get('input[placeholder="Latitud"]').type('23.8167', { delay: TD });
    cy.get('input[placeholder="Longitud"]').type('-100.9833', { delay: TD });
    cy.get('input[placeholder="Altitud"]').type('2750', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Historia').click();
    cy.wait(W);

    // Sección 3 — Historia Oral y Rituales
    cy.get('textarea[placeholder="Describe la historia oral del lugar sagrado..."]').type(
      'Wirikuta es el lugar de origen y destino del peregrinaje wixárika. Según la tradición oral, ' +
      'es aquí donde los antepasados capturaron al sol por primera vez. El Cerro Quemado es la morada ' +
      'de Tatewari (el Abuelo Fuego) y punto de convergencia de las cinco direcciones sagradas del universo wixárika.',
      { delay: TD },
    );
    cy.get('input[placeholder="Nombre del informante"]').first().type("Don Lucio Ríos Morales", { delay: TD });
    cy.get('input[placeholder="Procedencia"]').first().type('Jalisco', { delay: TD });
    cy.get('input[placeholder="Cargo / Rol"]').first().type("mara'akame", { delay: TD });
    // Agregar un ritual usando la nueva UI de tabla
    cy.contains('h3', 'Rituales Asociados').closest('.card').contains('button', 'Agregar').click();
    cy.wait(WS);
    cy.contains('h3', 'Rituales Asociados').closest('.card').find('select').first().select('peregrinacion');
    cy.get('input[placeholder="Nombre del ritual"]').first().type('Peyote — hikuri', { delay: TD });
    cy.get('input[placeholder="Temporalidad (ej. Enero)"]').first().type('Noviembre a enero', { delay: TD });
    cy.get('input[placeholder="Descripción breve"]').first().type(
      'Peregrinaje anual para recolección del peyote sagrado.',
      { delay: TD },
    );
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Elementos').click();
    cy.wait(W);

    // Sección 4 — Elementos Naturales (4 elementos)
    llenarElemento(0, 'Natural', 'Roca', 'Ofrenda y peregrinaje', 'Formación volcánica de basalto negro');
    cy.wait(WS);

    cy.contains('button', 'Agregar elemento natural').click();
    cy.wait(WS);
    llenarElemento(1, 'Natural', 'Manantial', 'Purificación ritual', 'Agua de origen volcánico, considerada sagrada');

    cy.contains('button', 'Agregar elemento natural').click();
    cy.wait(WS);
    llenarElemento(2, 'Natural', 'Otro', 'Hikuri — conexión con los dioses', 'Lophophora williamsii, especie endémica del desierto');

    cy.contains('button', 'Agregar elemento natural').click();
    cy.wait(WS);
    llenarElemento(3, 'Natural transformado', 'Roca', 'Depósito de ofrendas', 'Pared rocosa con pictografías y ofrendas votivas');

    cy.wait(WS);
    cy.contains('button', 'Siguiente: Conservación').click();
    cy.wait(W);

    // Sección 5 — Conservación y Riesgos
    cy.get('textarea[placeholder="Construcciones ilegales, turismo masivo, extracción..."]').type(
      'Turismo masivo no regulado, extracción ilegal de peyote por personas ajenas a la comunidad wixárika, ' +
      'acceso de vehículos sin permiso al área restringida.',
      { delay: TD },
    );
    cy.get('textarea[placeholder="Erosión, inundaciones, sismos, derrumbes..."]').type(
      'Erosión eólica sobre formaciones rocosas, intemperización de pictografías por lluvias ácidas.',
      { delay: TD },
    );
    cy.get('textarea[placeholder="Talamontes, contaminación, saqueo..."]').type(
      'Posible extracción de material pétreo para construcción, contaminación por residuos de turistas.',
      { delay: TD },
    );
    cy.get('textarea[placeholder="Incendios, sequía, inundaciones..."]').type(
      'Sequía prolongada que afecta la distribución del peyote, incendios en temporada seca.',
      { delay: TD },
    );
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Técnicos').click();
    cy.wait(W);

    // Sección 6 — Datos Técnicos y Aval Comunitario
    cy.get('input[type="date"]').first().type('2025-03-15');
    cy.get('input[type="time"]').first().type('08:30');
    cy.get('input[type="time"]').last().type('16:00');
    cy.get('input[type="number"]').eq(0).clear().type('48', { delay: TD });
    cy.get('input[type="number"]').eq(1).clear().type('6', { delay: TD });
    cy.get('input').filter('[value=""]').last().type('5.5', { delay: TD });
    cy.get('textarea[placeholder="Separados por coma"]').type(
      'Dr. José Martínez Rojo, Lic. Ana García Torres, Ing. Carlos Vega',
      { delay: TD },
    );
    cy.get('textarea').last().type(
      'Levantamiento realizado con pleno consentimiento de la asamblea comunitaria de San Andrés Cohamiata. ' +
      'Condiciones climáticas favorables durante todo el recorrido.',
      { delay: TD },
    );
    cy.get('.card').last().find('input').clear().type('Tatutsi Maxakwaxi, Gobernador Tradicional', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Ficha PDF').click();
    cy.wait(W);

    // Sección 7 — Ficha Técnica: subir PDF y finalizar
    subirPDF('ficha-tecnica-demo.pdf');
    cy.contains('ficha-tecnica-demo.pdf').should('be.visible');
    cy.wait(WS);
    cy.contains('button', 'Finalizar Registro').click();
    cy.wait(W * 2);

    // Expediente completo — vista de detalle; capturar ID
    cy.url().should('match', /\/expedientes\/[a-z0-9-]+$/)
      .then((url) => { cy.wrap(url.split('/').pop()).as('expId'); });
    cy.contains('Cerro Quemado').should('be.visible');
    cy.wait(W);

    cerrarSesion();

    // ─── 3. AUTORIDAD INDÍGENA: explorar expediente ────────────────────────
    loginUI('aut.demo01', 'Demo2025!');

    cy.get('@expId').then((id) => cy.visit(`/expedientes/${id}`));
    cy.wait(W);

    // Navegar por las pestañas del expediente
    cy.contains('button', 'Ubicación').click();
    cy.wait(WS);
    cy.contains('button', 'Historia Oral').click();
    cy.wait(WS);
    cy.contains('button', 'Elementos').click();
    cy.wait(WS);
    cy.contains('button', 'Conservación').click();
    cy.wait(WS);
    cy.contains('button', 'Datos Generales').click();
    cy.wait(W);

    cerrarSesion();

    // ─── 4. ADMIN: regresar expediente a borrador ──────────────────────────
    loginUI('admin', 'Admin2025!');

    cy.get('@expId').then((id) => cy.visit(`/expedientes/${id}`));
    cy.wait(W);

    // El botón "Regresar a Borrador" solo aparece cuando estado === 'Completo'
    cy.contains('button', 'Regresar a Borrador').click();
    cy.wait(W * 2);
    cy.contains('Borrador').should('be.visible');
    cy.wait(W);

    cerrarSesion();

    // ─── 5. INVESTIGADOR: editar con datos pre-rellenados y completar ──────
    loginUI('inv.demo01', 'Demo2025!');

    cy.get('@expId').then((id) => cy.visit(`/expedientes/${id}/editar`));
    cy.url().should('include', '/editar');
    cy.wait(W);

    // Verificar que puebloOriginario está pre-seleccionado en el selector
    cy.get('select').first().should('have.value', 'Wixárika');
    cy.wait(WS);

    // Actualizar el alias
    cy.get('input[placeholder="Alias / Otros Nombres del Lugar"]').clear().type('Wirikuta — Corazón del Mundo', { delay: TD });
    cy.wait(WS);
    cy.contains('button', 'Siguiente Sección').click();
    cy.wait(W);

    // Sección 2 — Ubicación (re-seleccionar con los selectores)
    cy.contains('label', 'Estado').parent().find('select').select('San Luis Potosí');
    cy.contains('label', 'Municipio').parent().find('select option').should('have.length.gt', 1);
    cy.contains('label', 'Municipio').parent().find('select').select('Catorce');
    cy.get('input[placeholder="Localidad o comunidad"]').clear().type('Ejido Wirikuta', { delay: TD });
    cy.contains('label', 'Tipo de Propiedad').parent().find('select').select('ejidal');
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Historia').click();
    cy.wait(W);

    // Sección 3 — Historia (datos pre-rellenados)
    cy.get('textarea[placeholder="Describe la historia oral del lugar sagrado..."]').should('not.have.value', '');
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Elementos').click();
    cy.wait(W);

    // Sección 4 — Elementos (datos pre-rellenados con 4 filas)
    cy.get('tbody tr').should('have.length.gte', 4);
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Conservación').click();
    cy.wait(W);

    // Sección 5 — Conservación (pre-rellenado)
    cy.get('textarea[placeholder="Construcciones ilegales, turismo masivo, extracción..."]').should('not.have.value', '');
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Técnicos').click();
    cy.wait(W);

    // Sección 6 — Técnicos (pre-rellenado)
    cy.get('.card').last().find('input').should('not.have.value', '');
    cy.wait(WS);
    cy.contains('button', 'Siguiente: Ficha PDF').click();
    cy.wait(W);

    // Sección 7 — Multimedia (placeholder, solo pasar)
    cy.contains('Archivos Multimedia').should('be.visible');
    cy.contains('button', 'Siguiente: Ficha PDF').click();
    cy.wait(W);

    // Sección 8 — Subir nueva ficha y finalizar
    subirPDF('ficha-tecnica-actualizada.pdf');
    cy.contains('ficha-tecnica-actualizada.pdf').should('be.visible');
    cy.wait(WS);
    cy.contains('button', 'Finalizar Registro').click();
    cy.wait(W * 2);

    cy.url().should('match', /\/expedientes\/[a-z0-9-]+$/);
    cy.contains('Cerro Quemado').should('be.visible');
    cy.wait(W);

    cerrarSesion();
  });
});
