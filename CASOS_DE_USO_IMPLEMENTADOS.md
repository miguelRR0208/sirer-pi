# Casos de Uso Implementados — SIRER-PI S1
## Versión actualizada: 2026-06-01

Fuente autoritativa: SRS V3.3. 22 CU del SRS V3.0 original.

---

## Roles del sistema

| Rol | Descripción |
|-----|------------|
| **Administrador** | Gestiona usuarios. Ve dashboard y detalle de expedientes. NO accede a lista/edición de expedientes. |
| **Investigador** | Crea y edita sus propios expedientes. Asigna Autoridades Indígenas a expedientes. |
| **AutoridadIndigena** | Edita únicamente los expedientes donde fue asignada por un Investigador. |
| **Ciudadano** | Acceso solo al portal público (sin login). |

---

## Registro de un Expediente — Flujo de 9 Secciones

El formulario de registro (NuevoRegistro / EditarExpediente) consta de 9 pasos. Cada sección guarda automáticamente al hacer clic en "Siguiente". Al hacer clic en "Anterior", los datos del formulario se guardan como borrador antes de retroceder, por lo que la información no se pierde.

| Paso | Sección | Corresponde a ficha INAH |
|------|---------|--------------------------|
| 1 | 1. Datos Generales | Sección 1 |
| 2 | 2. Datos Geográficos y de Ubicación | Sección 2 |
| 3 | 3. Uso Social — Historia, Relatos y Rituales | Sección 3 |
| 4 | 4. Conformación del Espacio Sagrado | Sección 4 |
| 5 | 5. Cartografía del Informante | Sección 5 |
| 6 | 6. Estado de Conservación | Sección 6 |
| 7 | 7. Información Técnica del Levantamiento | Sección 7 |
| 8 | 8. Aval Comunitario / Ejidal / Autoridad Local | Sección 8 |
| 9 | Ficha PDF (carga de ficha física escaneada) | — |

---

## CU-01 Crear Registro

**Actor:** Investigador  
**Flujo:** El investigador inicia un nuevo expediente con los campos mínimos obligatorios (Pueblo Originario, Comunidad, Nombre del Lugar) en la Sección 1. El sistema genera un folio único y crea el expediente en estado "Borrador".  
**Endpoint backend:** `POST /expedientes`  
**Restricción:** Solo Investigadores pueden crear nuevos expedientes.

## CU-02 Editar Datos Generales

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Modifica los campos de la Sección 1 (Pueblo Originario, Núcleo Agrario/Ejido/Localidad, Comunidad, No. Levantamiento, Fecha, Tipo de Espacio, Nombre, Alias, Cómo se llega).  
**Endpoint backend:** `PATCH /expedientes/:id/datos-generales`

## CU-03 Ubicación Geográfica

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Completa la Sección 2 — Estado, Municipio, Localidad, Tipo de propiedad, Tipo de georreferencia (Punto / Línea / Polígono), Punto de referencia en GPS, coordenadas (lat/lon decimales y GMS, UTM, altitud, área). Cuando es Polígono o Línea, se habilita la tabla de puntos con columnas: Punto de referencia, UTM, Margen de error, Altura. El mapa actualiza el marcador al hacer clic o al editar las coordenadas decimales manualmente.  
**Endpoint backend:** `PATCH /expedientes/:id/ubicacion`

## CU-04 Historia Oral

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 3 — Historia/relatos del espacio, informantes (nombre, procedencia, cargo/rol), rituales y actos ceremoniales (tipo, nombre, temporalidad, descripción). Permite adjuntar archivos de audio/video.  
**Endpoint backend:** `PATCH /expedientes/:id/historia-oral`

## CU-05 Elementos Físicos (Conformación del Espacio)

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 4 — Descripción general del espacio + tabla de elementos (Tipo N/NT, Forma N/NT, Ancestro/Deidad/Santo, Uso del lugar, Características, Elementos del lugar N/NT, Medidas L/AN/AL/P). Las opciones de Forma coinciden con la ficha INAH (nacimiento de agua, ojo de agua, manantial, río, arroyo, estanque, planta, árbol, camino, vereda, sendero, lugar de limpia, cuerpo rocoso, piedra, peñasco, barranco, cueva, monolito, pozo).  
**Endpoint backend:** `PUT /expedientes/:id/elementos-fisicos`

## CU-05b Cartografía del Informante (SECCIÓN 5)

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 5 — Carga de imagen del croquis del lugar + campo de observaciones.  
**Endpoint backend:** `POST /expedientes/:id/multimedia?seccion=croquis`

## CU-06 Conservación y Riesgos

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 6 — Un campo de texto para describir daños (humanos o naturales) y un campo para riesgos (humanos o naturales). No se separan por tipo según la ficha INAH.  
**Endpoint backend:** `PATCH /expedientes/:id/conservacion`

## CU-07 Datos Técnicos del Levantamiento

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 7 — Fecha, hora inicio/fin, fotografías realizadas (cantidad + del archivo ___ al ___), grabaciones realizadas (cantidad + del archivo ___ al ___ + duración), georreferencias realizadas (cantidad + del archivo ___ al ___), integrantes del equipo, comentarios finales.  
**Endpoint backend:** `PATCH /expedientes/:id/datos-tecnicos`

## CU-08 Aval Comunitario

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 8 — Asignación de usuarios con rol Autoridad Indígena al expediente (búsqueda por nombre/username, múltiples autoridades). Las autoridades asignadas pueden editar este expediente. Campo de Autoridad Local (texto libre) y tabla de participantes (Cargo, Nombre).  
**Endpoints backend:**  
- `PUT /expedientes/:id/aval-comunitario` — guarda autoridad local + participantes  
- `PATCH /expedientes/:id/autoridades` — asigna usuarios Autoridad Indígena al expediente

## CU-09 Catálogo Público

**Actor:** Ciudadano (sin login)  
**Flujo:** El portal público `/portal` y `/portal/catalogo` son accesibles sin autenticación. Muestra lista de expedientes publicados. Búsqueda por nombre del lugar y comunidad.  
**Endpoint backend:** `GET /portal/catalogo`

## CU-10 Buscar Expedientes

**Actor:** Investigador (solo los propios), AutoridadIndigena (solo los asignados), Administrador (todos)  
**Flujo:** Lista de expedientes con filtros por pueblo originario, comunidad, nombre del lugar, tipo de espacio y estado. El Investigador ve solo los expedientes que creó. La AutoridadIndigena ve solo los expedientes donde fue asignada. El Administrador ve todos.  
**Endpoint backend:** `GET /expedientes`

## CU-11 Editar Expediente

**Actor:** Investigador (expedientes propios), AutoridadIndigena (expedientes asignados)  
**Flujo:** Accede a cualquier sección del expediente y modifica los campos.  
**Endpoint backend:** todos los `PATCH`/`PUT` de secciones

## CU-12 Eliminar Expediente

**Actor:** Investigador (solo sus propios expedientes en estado Borrador)  
**Flujo:** Marca el expediente como "Eliminado" (baja lógica).  
**Endpoint backend:** `DELETE /expedientes/:id`

## CU-13 Iniciar Sesión

**Actor:** Administrador, Investigador, AutoridadIndigena  
**Flujo:** Formulario de login en `/login`. JWT con 8h de expiración.  
**Endpoint backend:** `POST /auth/login`

## CU-14 Cerrar Sesión

**Actor:** Administrador, Investigador, AutoridadIndigena  
**Flujo:** Botón "Cerrar sesión" en la barra lateral. Invalida el token en la lista negra.  
**Endpoint backend:** `POST /auth/logout`

## CU-15 Crear Usuario

**Actor:** Administrador  
**Flujo:** Formulario en `/usuarios/nuevo`. Campos: username, email, contraseña, nombre completo, rol, comunidad (opcional).  
**Endpoint backend:** `POST /usuarios`

## CU-16 Modificar Usuario

**Actor:** Administrador  
**Flujo:** Edita nombre completo y rol de un usuario.  
**Endpoint backend:** `PATCH /usuarios/:id`

## CU-17 Baja de Usuario

**Actor:** Administrador  
**Flujo:** Deshabilita la cuenta del usuario (baja lógica). El usuario no puede iniciar sesión.  
**Endpoint backend:** `PATCH /usuarios/:id/baja`

## CU-18 Cargar Multimedia

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Desde la sección de historia oral, croquis, o desde el detalle del expediente. Acepta imágenes, audio y video. Se almacena en PostgreSQL como bytea.  
**Endpoint backend:** `POST /expedientes/:id/multimedia`

## CU-19 Cargar Ficha PDF

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Sección 9 (Ficha PDF). Carga el scan de la ficha física firmada.  
**Endpoint backend:** `POST /expedientes/:id/ficha-pdf`

## CU-20 Generar Catálogo Excel

**Actor:** Investigador, Administrador  
**Flujo:** Exporta los expedientes a un archivo Excel. *(Pendiente de implementar en S2)*

## CU-21 Publicar Expediente

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Cambia el expediente a estado publicado, haciéndolo visible en el portal público.  
**Endpoint backend:** `POST /expedientes/:id/publicar`

## CU-22 Despublicar Expediente

**Actor:** Investigador, AutoridadIndigena (si asignada)  
**Flujo:** Retira el expediente del portal público.  
**Endpoint backend:** `POST /expedientes/:id/despublicar`

---

## Navegación por rol

### Administrador
- Dashboard (registros recientes → puede ver detalle de expediente)
- Gestión de Usuarios (`/usuarios`)
- Portal Público (enlace externo)

### Investigador
- Dashboard
- Lista de Expedientes (solo los propios)
- Nuevo Registro / Editar Expediente
- Detalle de Expediente
- Portal Público (enlace externo)

### AutoridadIndigena
- Dashboard
- Lista de Expedientes (solo los asignados)
- Editar Expedientes asignados
- Portal Público (enlace externo)

### Sin login (Ciudadano)
- Portal Público (`/portal`, `/portal/catalogo`, `/portal/registro/:id`)
- Enlace al Panel Administrativo en el header del portal

---

## Búsqueda de Autoridades Indígenas (para asignación)

Endpoint: `GET /usuarios/buscar-autoridades?q=nombre`  
Accesible por: Investigador, AutoridadIndigena  
Retorna: `{ resultados: [{ id, nombreCompleto, username, comunidad }] }`  
Solo usuarios con rol `AutoridadIndigena` y estado activo.

---

## Notas técnicas

- **Persistencia al navegar**: Cada sección guarda automáticamente al hacer clic en "Siguiente". Al hacer clic en "Anterior", los datos se guardan como borrador antes de retroceder. Al regresar a una sección visitada, los datos se recargan desde el servidor.
- **Filtrado por rol**: Los Investigadores ven solo sus expedientes. Las Autoridades Indígenas ven solo los expedientes donde su ID está en el campo `autoridades_asignadas`. Los Administradores ven todos.
- **Portal público**: Accesible sin autenticación en `/portal`. Requiere aceptar el aviso cultural. El header incluye enlace de acceso rápido al panel administrativo.
