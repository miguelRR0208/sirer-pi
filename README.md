# SIRER-PI — Sistema de Registro de Espacios Sagrados

Sistema para el registro y gestión de espacios sagrados de pueblos originarios, desarrollado para el INAH.

---

## Requisitos previos

- Docker Desktop instalado y en ejecución
- Docker Compose incluido (viene con Docker Desktop)
- Node.js 20+ y npm (solo si se van a ejecutar las pruebas localmente)

---

## Levantar el sistema

Desde la raíz del proyecto:

```bash
docker compose up --build
```

Esto levanta tres servicios:

| Servicio | Puerto | Descripcion |
|----------|--------|-------------|
| web      | 80     | Aplicacion React (Nginx) |
| api      | 3000   | API NestJS |
| db       | 5432   | PostgreSQL 16 |

Una vez iniciado, abrir el navegador en `http://localhost`.

Para detener el sistema:

```bash
docker compose down
```

Para eliminar tambien los datos de la base de datos:

```bash
docker compose down -v
```

---

## Variables de entorno

El sistema usa valores por defecto definidos en `docker-compose.yml`. Para sobreescribirlos, crear un archivo `.env` en la raiz del proyecto:

```env
POSTGRES_DB=sirer_pi
POSTGRES_USER=sirer_user
POSTGRES_PASSWORD=sirer_pass
JWT_SECRET=cambia_este_secreto_en_produccion
JWT_EXPIRES_IN=8h
```

En produccion es obligatorio cambiar `JWT_SECRET` por un valor seguro.

---

## Usuario administrador

Al iniciar la API por primera vez, se crea automaticamente un usuario administrador si no existe ninguno con rol `Administrador`. La logica esta en:

```
backend/src/shared/seed/admin.seed.ts
```

Credenciales iniciales:

```
username: admin
password: Admin2025!
```

No es necesario ejecutar ningun comando adicional. El seed corre al arrancar la API.

---

## Usuarios de prueba para Cypress

Las pruebas E2E requieren dos usuarios adicionales que no se crean automaticamente: un Investigador y una Autoridad Indigena. Deben existir en la base de datos antes de correr las pruebas.

Crearlos una sola vez con el sistema corriendo, usando el usuario admin desde `http://localhost/usuarios/nuevo`, o via API:

```bash
# Obtener token de admin
TOKEN=$(curl -s -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin2025!"}' | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

# Crear investigador de prueba
curl -s -X POST http://localhost/api/usuarios \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"username":"inv_test01","email":"inv.test01@inah.gob.mx","password":"InvTest2025!","nombreCompleto":"Investigador de Prueba","rol":"Investigador"}'

# Crear autoridad indigena de prueba
curl -s -X POST http://localhost/api/usuarios \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"username":"aut_test01","email":"aut.test01@inah.gob.mx","password":"AutTest2025!","nombreCompleto":"Autoridad de Prueba","rol":"AutoridadIndigena"}'
```

Las credenciales de estos usuarios estan definidas en `frontend/cypress/fixtures/usuarios.json`.

---

## Pruebas del backend (unitarias)

Desde la carpeta `backend`:

```bash
cd backend
npm install
npm test
```

Se ejecutan 129 pruebas unitarias con Jest. No requieren base de datos ni Docker.

Para ver cobertura:

```bash
npm run test:cov
```

---

## Pruebas del frontend (E2E con Cypress)

Requieren que el sistema este corriendo (`docker compose up --build`) y que los usuarios de prueba existan.

Desde la carpeta `frontend`:

```bash
cd frontend
npm install
```

Modo interactivo (abre el navegador de Cypress):

```bash
npm run test:e2e
```

Modo consola (headless, para CI):

```bash
npm run test:e2e:run
```

---

## Estructura del proyecto

```
inah-project-4devs/
  backend/     API NestJS (arquitectura hexagonal)
  frontend/    Aplicacion React + Vite + Cypress
  docker-compose.yml
```
