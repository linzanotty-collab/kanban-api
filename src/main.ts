import Fastify from "fastify";
import { dataSource } from "./common/dataSource";
import { registerCreateBoardRoute } from "./board/http/post-create-board";
import { registerUpdateBoardRoute } from "./board/http/patch-update-board";
import { registerDeleteBoardRoute } from "./board/http/delete-board";
import { registerCreateTaskRoute } from "./task/http/post-create-task";
import { registerGetBoardRoute } from "./board/http/get-board";
import { registerUpdateTaskRoute } from "./task/http/patch-update-task";

console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_USER:", process.env.DB_USER);

const app = Fastify();

registerCreateBoardRoute(app);
registerUpdateBoardRoute(app);
registerDeleteBoardRoute(app);
registerCreateTaskRoute(app);
registerGetBoardRoute(app);
registerUpdateTaskRoute(app);



async function start(): Promise<void> {
  try {
    await dataSource.initialize();
    console.log("DB i connected");
    await app.listen({ port: 3000 });
    console.log("Server listening on port 3000");
  } catch (error) {
    console.error("Could not start the server:", error);
    process.exit(1);
  }
}

start();