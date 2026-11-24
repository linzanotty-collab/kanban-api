import { FastifyInstance } from "fastify";
import { BoardDoesNotExistError } from "../business/update-board"
import { getBoard } from "../business/get-board";

const idFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function registerGetBoardRoute(app: FastifyInstance) {
    app.get("/boards/:boardId", async (request, reply) => {

        const params = request.params as { boardId: string };

        if (!idFormat.test(params.boardId)) {
            return reply.code(400).send({ message: "Invalid board id" });
        }

        try {
            const foundBoard = await getBoard(params.boardId);
            return reply.code(200).send(foundBoard);

        }
        catch (error) {

            if (error instanceof BoardDoesNotExistError) {
                return reply.code(404).send({ message: "This board doesn't exist" });
            }

            console.error(error);
            return reply.code(500).send({ message: "Internal server error" });
        }

    })
}