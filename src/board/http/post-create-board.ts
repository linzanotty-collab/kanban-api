import { FastifyInstance } from "fastify";
import { createBoard, InvalidBoardNameError, NameExistsError } from "../business/create-board"

export function newBoard (app: FastifyInstance) {
    app.post("/boards", async (request, reply) => {
        const body = request.body as { name?: unknown } | undefined;
        
        const name = body?.name;

        try {
            const newBoardCreated = await createBoard(body?.name);
            return reply.code(201).send(newBoardCreated);
        } 
        catch (error) {
            
            if (error instanceof InvalidBoardNameError) {
                return reply.code(400).send({message: "Invalid name"});
            }
            if (error instanceof NameExistsError) {
            return reply.code(409).send({message: "This board name already exists."});
            }

            return reply.code(500).send({ message: "Internal server error" });
        }

})}