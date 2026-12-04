import { FastifyInstance } from "fastify";
import { createBoard, InvalidBoardNameError, BoardNameAlreadyExistsError } from "../business/create-board"

export function registerCreateBoardRoute (app: FastifyInstance) {
    app.post("/boards", async (request, reply) => {
        const body = request.body as { name?: unknown } | undefined;

        try {
            const createdBoard = await createBoard(body?.name);
            return reply.code(201).send(createdBoard);
        } 
        catch (error) {
            
            if (error instanceof InvalidBoardNameError) {
                return reply.code(400).send({message: "Invalid name"});
            }
            if (error instanceof BoardNameAlreadyExistsError) {
            return reply.code(409).send({message: "This board name already exists."});
            }

            console.error(error)
            return reply.code(500).send({ message: "Internal server error" });
        }

})}