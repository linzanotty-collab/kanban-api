# Kanban API

API REST para un tablero kanban, desarrollada con Node.js, Fastify, TypeORM, PostgreSQL y TypeScript. Permite crear, renombrar y eliminar tableros, obtener un tablero con todas sus tareas, crear tareas dentro de un tablero y mover su estado de `TO_DO` a `IN_PROGRESS` y de `IN_PROGRESS` a `DONE`.

## Requisitos

- Node.js (versión utilizada: v26.13.1)
- PostgreSQL 17 (pgAdmin es opcional y sirve para consultar la base)

## Cómo correrlo

Primero se instalan las dependencias:

```
npm install
```

Luego se crea en PostgreSQL una base vacía llamada `kanban_db` y se copia el archivo `.env.example` como `.env`, completando los datos de conexión (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`).


A continuación se ejecutan las migraciones (ver la sección siguiente) y se inicia el servidor:

```
npx ts-node src/main.ts
```

El servidor queda disponible en `http://localhost:3000`. No se actualiza automáticamente: ante cualquier cambio en el código hay que ejecutar `Ctrl + C` y volver a iniciarlo.

## Migraciones

Las tablas se crean mediante migraciones de TypeORM, ubicadas en `src/migrations`:

```
npx typeorm-ts-node-commonjs migration:run -d src/common/dataSource.ts
```

## Endpoints

| Método | Ruta | Body | Descripción | Códigos |
|---|---|---|---|---|
| POST | `/boards` | `{ "name": "..." }` | Crea un tablero | 201, 400, 409 |
| PATCH | `/boards/:boardId` | `{ "name": "..." }` | Modifica el nombre de un tablero | 200, 400, 404, 409 |
| DELETE | `/boards/:boardId` | | Elimina un tablero y sus tareas | 204, 400, 404 |
| GET | `/boards/:boardId` | | Devuelve el tablero con sus tareas, ordenadas por nombre | 200, 400, 404 |
| POST | `/boards/:boardId/tasks` | `{ "name": "..." }` | Crea una tarea, que inicia en `TO_DO` | 201, 400, 404, 409 |
| PATCH | `/tasks/:taskId` | `{ "state": "..." }` | Mueve el estado de una tarea | 200, 400, 404, 409 |

Los errores responden siempre con el formato `{ "message": "..." }`. El código 400 corresponde a datos inválidos (id mal formado, estado inexistente), el 404 a un tablero o tarea que no existe, y el 409 a un conflicto: nombre repetido o movimiento de estado no permitido.

Los nombres se guardan sin espacios al inicio ni al final y no pueden superar los 150 caracteres. No puede haber dos tableros con el mismo nombre, ni dos tareas con el mismo nombre dentro de un mismo tablero (en tableros distintos sí es posible). Las tareas avanzan de a un paso: no se puede saltar un estado, volver atrás ni permanecer en el mismo.

## Pruebas

Todas las rutas se probaron con Postman, tanto en los casos exitosos como en los de error, y los resultados se verificaron en la base mediante pgAdmin. 

## Organización del código

El código se divide por funcionalidad (`board` y `task`), y cada una contiene tres capas: `http`, `business` y `persistence`. En `http` se lee la petición y se arma la respuesta, en `business` se aplican las reglas, y en `persistence` se accede a la base de datos. La dependencia va siempre en ese sentido, y cada capa traduce los errores de la inferior hasta llegar al código HTTP. Además existen la carpeta `common` (configuración y conexión) y la carpeta `migrations`.

## Decisiones de diseño

Los nombres repetidos no se controlan solo desde el código: la base cuenta con un índice único, que también cubre el caso de dos pedidos simultáneos. El estado de la tarea es un enum de la base, mientras que las reglas sobre qué movimientos están permitidos se encuentran en `business`. Para mover el estado, primero se lee la tarea y luego se realiza el cambio solo si continúa en el estado leído; si otro pedido la modificó en el medio, no se cambia nada y se responde 409. Por último, crear una tarea requiere conocer el tablero (`/boards/:boardId/tasks`), pero moverla solo requiere su id (`/tasks/:taskId`).

## Mejoras posibles

Agregar `createdAt` y `updatedAt` a tableros y tareas, y unificar en un solo lugar las validaciones que hoy se repiten (formato del id y del nombre).