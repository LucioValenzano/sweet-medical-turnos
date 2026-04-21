# Gitflow del Proyecto
Este repositorio sigue una estrategia de trabajo basada en **ramas por entrega**, donde cada entrega se desarrolla de forma aislada y luego se integra a la rama principal mediante Pull Request.

## Flujo de trabajo
- Cada nueva entrega se desarrolla en una **rama independiente**.
- Las ramas representan una **entrega completa y funcional**.
- Una vez finalizada, se realiza un Pull Request hacia `main`.

## Estructura de ramas
- `main`: rama principal. Contiene el código estable y listo para producción.
- `Entrega_Nx`: ramas de desarrollo para cada entrega (por ejemplo: `Entrega_N1`, `Entrega_N2`, etc.).

## Proceso de trabajo
1. Crear una nueva rama a partir de `main`:

   ```bash
   git checkout main
   git pull origin main
   git checkout -b "Entrega_Nx"


## Reglas
Está prohibido trabajar directamente sobre la rama main.
Todo merge a la rama main debe integrarse mediante un Pull Request (PR).
Cada rama debe corresponder a una única entrega (Entrega_Nx).
Las entregas deben estar completas y funcionales antes de abrir el PR.
Los Pull Requests deben ser revisados antes de ser mergeados.
Se recomienda mantener la rama de trabajo actualizada con main para evitar conflictos.

## Recomendaciones primer entrega 
Eventualmente separar en ramas por feature/nombre_del_feature o fix/nombre_del_fix
Main -- Develop -- feature o fix
Revisar parámetros constructores (necesito todos al momento de instanciar?)
