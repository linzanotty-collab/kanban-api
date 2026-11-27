import { FastifyInstance } from "fastify";
import { updateTask, InvalidTaskStateError, TaskDoesNotExistError, InvalidTaskTransitionError, TaskStateConflictError } from "../business/update-task";

const idFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;


export function registerUpdateTaskRoute (app: FastifyInstance) {
    app.patch("/tasks/:taskId", async (request, reply) => {

        const params = request.params as { taskId: string };

        if (!idFormat.test(params.taskId)) {
            return reply.code(400).send({ message: "Invalid task id" });
        }


        const body = request.body as { state?: unknown } | undefined;

        try {
            const updatedTask = await updateTask(params.taskId, body?.state);
            return reply.code(200).send(updatedTask);
        } 
        catch (error) {
            
            if (error instanceof InvalidTaskStateError) {
                return reply.code(400).send({message: "Invalid task status: the value must be: TO_DO, IN_PROGRESS, DONE"});
            }
            if (error instanceof InvalidTaskTransitionError) {
            return reply.code(409).send({message: "Invalid transition status they would must be: TO_DO => IN_PROGRESS => DONE"});
            }
            if (error instanceof TaskDoesNotExistError) {
            return reply.code(404).send({message: "This task doesn't exist"});
            }
            if (error instanceof TaskStateConflictError) {
            return reply.code(409).send({message: "The task state was changed by another request"});
            }

            console.error(error)
            return reply.code(500).send({ message: "Internal server error" });
        }
    }
)}