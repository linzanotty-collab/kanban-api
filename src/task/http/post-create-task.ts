import { FastifyInstance } from "fastify";
import { createTask, InvalidTaskNameError, TaskNameAlreadyExistsError } from "../business/create-task";
import { BoardDoesNotExistError } from "../../board/business/update-board";

const idFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


export function registerCreateTaskRoute (app: FastifyInstance) {
    app.post("/boards/:boardId/tasks", async (request, reply) => {

        const params = request.params as { boardId: string };

        if (!idFormat.test(params.boardId)) {
            return reply.code(400).send({ message: "Invalid board id" });
        }


        const body = request.body as { name?: unknown } | undefined;

        try {
            const createdTask = await createTask(params.boardId, body?.name);
            return reply.code(201).send(createdTask);
        } 
        catch (error) {
            
            if (error instanceof InvalidTaskNameError) {
                return reply.code(400).send({message: "Invalid task name"});
            }
            if (error instanceof TaskNameAlreadyExistsError) {
            return reply.code(409).send({message: "This task name already exists."});
            }
            if (error instanceof BoardDoesNotExistError) {
            return reply.code(404).send({message: "This board doesn't exist"});
            }

            console.error(error)
            return reply.code(500).send({ message: "Internal server error" });
        }
    }
)}