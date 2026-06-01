# Auditoría y Cambios — SIRER-PI S1

## Fecha: 2026-06-01

---

## Notas de la aplicación (revisión del revisor)

### Sección 1 — Datos Generales
- [x] "Nuevo Agente" → "Núcleo Agrario / Ejido / Localidad"
- [x] Eliminar botón "Guardar" redundante (solo queda "Siguiente Sección")

### Sección 2 — Datos Geográficos y de Ubicación
- [x] Agregar campo "Punto de referencia en GPS" (texto libre)
- [x] Faltaba columna "Altura" en la tabla poligonal
- [x] Sincronizar mapa al editar coordenadas decimales manualmente
- [x] Mover croquis a sección 5 propia
- [ ] Verificar que lat/lon/GMS siempre visible (ya está en el código)
- [ ] Validar formato de coordenadas (pendiente, complejidad alta)

### Sección 3 — Uso Social (Historia Oral) → Todo bien

### Sección 4 — Conformación del Espacio Sagrado
- [x] Agregar textarea de descripción general antes de la tabla
- [x] Corregir opciones de "Forma" para coincidir con la ficha
- [x] Agregar columna "Elementos del lugar Natural/Natural transformado"
- [x] Corregir nombres de columnas (Ancestro/Deidad/Santo, Uso del lugar, Medidas L/AN/AL/P)
- [x] Eliminar croquis de esta sección

### Sección 5 — Cartografía del Informante (NUEVA)
- [x] Creado SeccionCroquis.tsx con upload de croquis + observaciones

### Sección 6 — Estado de Conservación
- [x] Era la sección 5, renombrada
- [x] Daños humanos/naturales → un solo campo "Daños"
- [x] Riesgos humanos/naturales → un solo campo "Riesgos"

### Sección 7 — Información Técnica del Levantamiento
- [x] Era la sección 6, renombrada
- [x] Campos "del archivo ___ al ___" para fotos, grabaciones y georreferencias
- [x] Mover Aval Comunitario a sección propia

### Sección 8 — Aval Comunitario (NUEVA)
- [x] Creado SeccionAval.tsx
- [ ] Agregar búsqueda de usuario Autoridad Indígena para asignar al expediente

### General
- [x] Faltaba sección 8 (Aval Comunitario)
- [x] Nombres completos de secciones según la ficha
- [ ] Al presionar "Anterior" se borran datos → PENDIENTE (fix en NuevoRegistro)
- [x] Admin en "registros recientes" lleva a gestión usuarios → fix en App.tsx
- [ ] Portal público requería login → Ya es público (rutas sin RutaProtegida)
- [ ] Autoridad Indígena puede ver/editar todos los expedientes → PENDIENTE

### Conversación adicional
- [x] Admin NO debe ver lista de expedientes, solo gestión de usuarios
- [ ] Al dar "Siguiente" debe guardarse; al volver no debe desaparecer info → PENDIENTE
- [ ] Sección Aval: búsqueda de usuario Autoridad Indígena para asignar → PENDIENTE
- [ ] Autoridad Indígena asignada puede editar ese expediente (no todos) → PENDIENTE

---

## Cambios de código (commit 52f0ef2)

### Backend
- `ubicacion.entity.ts` + `orm-entity.ts` + `dto` + `domain-service` → campo `puntoReferenciaGps`
- `datos-tecnicos.entity.ts` + `orm-entity.ts` + `dto` + `use-case` → 6 campos de rango de archivos

### Frontend
- `SeccionDatosGenerales.tsx` → label Núcleo Agrario, eliminar btn Guardar
- `SeccionUbicacion.tsx` → puntoReferenciaGps, tabla poligonal con Altura, sync mapa, sin croquis
- `SeccionElementos.tsx` → descripción, FORMAS corregidas, columna elementosLugar, sin croquis
- `SeccionCroquis.tsx` (NUEVO) → Sección 5
- `SeccionConservacion.tsx` → campos unificados daños/riesgos
- `SeccionTecnicos.tsx` → campos del archivo..al, sin aval
- `SeccionAval.tsx` (NUEVO) → Sección 8
- `NuevoRegistro.tsx` + `EditarExpediente.tsx` → 9 secciones
- `App.tsx` → admin puede ver detalle expediente
- `PortalPublico.tsx` → enlace al panel administrativo

---

## Auditoría completa (2026-06-01)

### Críticos detectados
- C1: Falta validar `usuarioRol` antes de enviarlo al use case (aunque el guard ya lo filtra)
- C2: UUID en AvalComunitario se regenera en cada upsert (debe preservar ID existente)
- C3: `puebloOriginario` guardado como string en ORM pero tipado como enum en dominio
- C4: Estado "Eliminado" no protegido en frontend (se muestra aunque eliminado)
- C5: URLs de multimedia sin token temporal

### Altos detectados
- A1: Guards ejecutados en secuencia correcta pero sin nota explícita
- A2: Endpoint perfil correcto (lee de JWT, no de param)
- A3: UUID de ubicación generado en controller (viola hexagonal)
- A4: Sin manejo de 401/403 en frontend (no hay interceptor de sesión expirada)

### Pendientes de implementar en esta sesión
1. Persistencia de datos al navegar entre secciones (Anterior/Siguiente)
2. AutoridadIndigena: asignar usuarios a expediente + filtrar acceso
3. Endpoint búsqueda de usuarios por rol (accesible a Investigador)
4. Fix C2: UUID en aval
5. Actualizar documento de casos de uso

---

## Arquitectura de roles

| Rol | Expedientes | Usuarios | Portal |
|-----|------------|---------|--------|
| Administrador | Solo ver detalle (vía dashboard) | Gestión completa | Sí |
| Investigador | Todos (solo los propios) | No | Sí |
| AutoridadIndigena | Solo los asignados | No | Sí |
| Ciudadano | No (solo portal público) | No | Sí |

## Estructura de expediente.autoridadesAsignadas

Campo `autoridades_asignadas: string[]` (jsonb) en tabla `expedientes`.
Contiene UUIDs de usuarios con rol `AutoridadIndigena` asignados a ese expediente.

La `AutoridadIndigena` solo puede editar expedientes donde su ID está en ese array.
