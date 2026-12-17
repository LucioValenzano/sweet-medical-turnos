# Sweet Medical

Sistema de gestión de turnos médicos con portales para pacientes, médicos y administradores. Trabajo práctico grupal de Desarrollo de Software (UTN FRBA).

## Tecnologías
- **Frontend:** React, React Router, Material UI
- **Backend:** Node.js, Express, API REST
- **Base de datos:** MongoDB, Mongoose
- **Autenticación:** JWT, bcrypt
- **Testing:** Jest, Supertest, Cypress

## Mi aporte
- Backend en capas para la gestión de especialidades y prácticas médicas.
- Pantallas para pacientes: búsqueda y preselección de turnos.

## Cómo ejecutarlo
Requisitos: Node.js y MongoDB en ejecución.

1. Instalar dependencias desde la raíz:

       npm install

2. En `packages/backend` y `packages/frontend`, copiar `.env.example` como `.env`.
3. (Opcional) Cargar usuarios de prueba:

       npm run seed:usuarios --workspace=backend

4. Levantar backend y frontend:

       npm start

La app queda en http://localhost:3000 y la API en http://localhost:8000.
