# Kanban API

API para un tablero kanban, desarrollada con Node.js, Fastify, TypeORM, PostgreSQL y TypeScript. Permite crear, renombrar y eliminar tableros, obtener un tablero con todas sus tareas, crear tareas dentro de un tablero y mover su estado de `TO_DO` a `IN_PROGRESS` y de `IN_PROGRESS` a `DONE`.

## Requisitos

- Node.js (versión utilizada: v26.13.1)
- PostgreSQL 17 (se utilizó: pgAdmin)

## Cómo correrlo

Primero se instalan las dependencias:

```
npm install
```

`DB_USER` debe ser un usuario que ya exista en el PostgreSQL de cada equipo (por ejemplo `postgres` en Windows; en Mac con Homebrew, el nombre del usuario de la Mac). En una instalación local, `DB_PASSWORD` puede ser cualquier valor si PostgreSQL está configurado sin contraseña para conexiones locales.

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

Los nombres se guardan sin espacios al inicio ni al final. No puede haber dos tableros con el mismo nombre, ni dos tareas con el mismo nombre dentro de un mismo tablero (en tableros distintos sí es posible). Las tareas avanzan de a un paso: no se puede saltar un estado, volver atrás ni permanecer en el mismo.

## Pruebas

Las pruebas unitarias se escriben con Vitest. Para ejecutarlas:

Antes de ejecutarlas hay que crear el archivo `.env` (ver "Cómo correrlo"), porque la configuración de conexión se lee al cargar el proyecto, aunque las pruebas no usen la base de datos.

```
npm test
```

Cubren la capa `business`, donde están las reglas del sistema:

- **Mover el estado de una tarea:** los dos movimientos permitidos (`TO_DO` a `IN_PROGRESS` y `IN_PROGRESS` a `DONE`); los movimientos prohibidos (saltar un estado, volver atrás y quedarse en el mismo); un estado inexistente o que no es texto; una tarea que no existe; y el caso en que otro pedido cambió el estado en el medio.
- **Crear y renombrar un tablero:** un nombre válido (con y sin espacios alrededor, y de exactamente 150 caracteres); el rechazo de nombres que no son texto, vacíos, formados solo por espacios o de más de 150 caracteres; un nombre repetido; y, al renombrar, un tablero inexistente.
- **Borrar un tablero y obtenerlo con sus tareas:** el caso exitoso (el tablero con tareas y sin ellas), un tablero inexistente, y que un error inesperado se propague sin modificarse.
- **Crear una tarea:** un nombre válido (con y sin espacios alrededor, y de exactamente 150 caracteres); y el rechazo de nombres que no son texto, vacíos, formados solo por espacios o de más de 150 caracteres, de un nombre repetido y de un tablero inexistente.

En estas pruebas la capa de persistencia se reemplaza por una versión con mock, por lo que no necesitan base de datos ni servidor levantado.

### Pruebas manuales

Todas las rutas se probaron con Postman, tanto en los casos exitosos como en los de error, y los resultados se verificaron en la base mediante pgAdmin.

### Qué no cubren las pruebas no manuales

No incluyen la capa de persistencia (ni los índices únicos de la base), las rutas HTTP con su traducción de errores a códigos, ni las operaciones de tableros. Estos puntos quedan cubiertos solo por las pruebas manuales y se detallan en la sección de mejoras.

## Organización del código

El código se divide por funcionalidad (`board` y `task`), y cada una contiene tres capas: `http`, `business` y `persistence`. En `http` se lee la petición y se arma la respuesta, en `business` se aplican las reglas, y en `persistence` se accede a la base de datos. La dependencia va siempre en ese sentido, y cada capa traduce los errores de la inferior hasta llegar al código HTTP. Además existen la carpeta `common` (configuración y conexión) y la carpeta `migrations`.

## Decisiones de diseño

Los nombres repetidos no se controlan solo desde el código: la base cuenta con un índice único, que también cubre el caso de dos pedidos simultáneos (rate condition). El estado de la tarea es un enum de la base, mientras que las reglas sobre qué movimientos están permitidos se encuentran en `business`. Para mover el estado, primero se lee la tarea y luego se realiza el cambio solo si continúa en el estado leído; si otro pedido la modificó en el medio, no se cambia nada y se responde 409. Por último, crear una tarea requiere conocer el tablero (`/boards/:boardId/tasks`), pero moverla solo requiere su id (`/tasks/:taskId`).

## Mejoras posibles

- Pruebas de integración contra una base PostgreSQL exclusiva para pruebas, aplicando las migraciones antes de cada ejecución y limpiando las tablas entre casos.
- Pruebas de las rutas HTTP, para verificar que cada error se traduzca al código correcto.
- Pruebas de `business` para las operaciones de tableros.
- Agregar `createdAt` y `updatedAt` a tableros y tareas.
- Unificar en un solo lugar las validaciones que hoy se repiten (formato del id y del nombre).
- Que las pruebas unitarias no dependan del archivo `.env`.
