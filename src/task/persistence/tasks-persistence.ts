import { dataSource } from "../../common/dataSource";
import { TaskEntity, TaskState } from "./task-entity";
import { QueryFailedError } from "typeorm";
import { BoardNotFoundError } from "../../board/persistence/boards-persistence";


export type Task = { id: string, name: string, state: TaskState };

export class DuplicateTaskNameError extends Error { }

export class TaskNotFoundError extends Error { }

export class TaskStateChangedError extends Error { }


export class TaskPersistence {
    async create(boardId: string, name: string): Promise<Task> {
        const repository = dataSource.getRepository(TaskEntity);

        try {
            const saved = await repository.save({ boardId, name })
            return { id: saved.id, name: saved.name, state: saved.state };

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

    async getTask(id: string): Promise<Task> {
        const repository = dataSource.getRepository(TaskEntity);

        const result = await repository.findOneBy({ id })

        if (result === null) {
            throw new TaskNotFoundError();
        }

        return { id: result.id, name: result.name, state: result.state };

    }
    async updateTasksState(id: string, actualState: TaskState, newState: TaskState): Promise<Task> {
        const repository = dataSource.getRepository(TaskEntity);

        const result = await repository.update({ id, state: actualState }, { state: newState })

        if (result.affected === 0) {
            await this.getTask(id);
            throw new TaskStateChangedError();
        }

        if (result.affected === undefined) {
            throw new Error(`Could not determine how many tasks were updated`);
        }

        return this.getTask(id);

    }
}

