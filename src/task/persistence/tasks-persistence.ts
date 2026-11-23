import { dataSource } from "../../common/dataSource";
import { TaskEntity } from "./task-entity";
import { QueryFailedError } from "typeorm";
import { BoardNotFoundError } from "../../board/persistence/boards-persistence";


export type Task = { id: string, name: string };

export class DuplicateTaskNameError extends Error { }

export class TaskPersistence {
    async create(boardId: string, name: string): Promise<Task> {
        const repository = dataSource.getRepository(TaskEntity);

        try {
            const saved = await repository.save({boardId, name })
            return { id: saved.id, name: saved.name };

        } catch (error) {

            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === "23505"
            ) {
                throw new DuplicateTaskNameError();
            }

            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === "23503"
            ) {
                throw new BoardNotFoundError();
            }

            throw error;
        }
    }

}