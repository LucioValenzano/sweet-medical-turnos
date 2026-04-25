# Gitflow del Proyecto
Este repositorio sigue una estrategia de trabajo basada en **Ambientes** por rama.

## Flujo de trabajo
- Cada nueva entrega se desarrolla de forma aislada al main en la rama Dev, la cual va a tener **n ramas paralelas**.
- Las ramas paralelas representan un **arreglos o nuevas funcionalidades** para la entrega.
- Una vez probado que funcione se integra lo hecho a la rama Dev, mediante merges.
- Una vez finalizada la devolucion de la entrega, se hara un Pull Request (PR) a la rama principal `main`.

## Estructura de ramas
- `main`: Rama principal. Contiene el código estable y listo para producción.
- `Dev`: Rama de pruebas. Contiene el codigo anterior a la entrega.
  - `feat-nombre_del_feat`: Rama paralela a Dev. Contiene nuevas funcionalidades del proyecto.
  - `fix-nombre_del_fix`: Rama paralela a Dev. Contiene arreglos del proyecto.

## Reglas
1. Está prohibido trabajar directamente sobre la rama principal `main`.
2. Todo merge a la rama main debe integrarse mediante un Pull Request (PR).
3. El contenido de las ramas paralelas a Dev, debe ser revisado antes de mergear a `Dev`.
