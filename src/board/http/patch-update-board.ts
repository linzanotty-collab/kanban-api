import { FastifyInstance } from "fastify";
import { updateBoard, BoardDoesNotExistError } from "../business/update-board"
import { InvalidBoardNameError, BoardNameAlreadyExistsError } from "../business/create-board"

const idFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function registerUpdateBoardRoute(app: FastifyInstance) {
    app.patch("/boards/:boardId", async (request, reply) => {

        const params = request.params as { boardId: string };

        if (!idFormat.test(params.boardId)) {
            return reply.code(400).send({ message: "Invalid board id" });
        }

        const body = request.body as { name?: unknown } | undefined;

        try {
            const updatedBoard = await updateBoard(params.boardId, body?.name);
            return reply.code(200).send(updatedBoard);

        }
        catch (error) {

            if (error instanceof InvalidBoardNameError) {
                return reply.code(400).send({ message: "Invalid name" });
            }
            if (error instanceof BoardNameAlreadyExistsError) {
                return reply.code(409).send({ message: "This board name already exists." });
            }
            if (error instanceof BoardDoesNotExistError) {
                return reply.code(404).send({ message: "This board doesn't exist" });
            }

            console.error(error);
            return reply.code(500).send({ message: "Internal server error" });
        }

    })
}