import { FastifyInstance } from "fastify";
import { deleteBoard } from "../business/delete-board"
import { BoardDoesNotExistError } from "../business/update-board"


const idFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function registerDeleteBoardRoute(app: FastifyInstance) {
    app.delete("/boards/:boardId", async (request, reply) => {

        const params = request.params as { boardId: string };

        if (!idFormat.test(params.boardId)) {
            return reply.code(400).send({ message: "Invalid board id" });
        }

        try {
            const deletedBoard = await deleteBoard(params.boardId);
            return reply.code(204).send(deletedBoard);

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