import { dataSource } from "../../common/dataSource";
import { BoardEntity } from "./board-entity";
import { QueryFailedError } from "typeorm";
import { TaskEntity, TaskState } from "../../task/persistence/task-entity";


export type Board = { id: string, name: string };

export type BoardWithTasks = {
  id: string,
  name: string,
  tasks: { id: string, name: string, state: TaskState }[]
};

export class DuplicateBoardNameError extends Error { }

export class BoardNotFoundError extends Error { }

export class BoardsPersistence {
  async create(name: string): Promise<Board> {
    const repository = dataSource.getRepository(BoardEntity);

    try {
      const saved = await repository.save({ name })
      return { id: saved.id, name: saved.name };

    } catch (error) {

      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === "23505"
      ) {
        throw new DuplicateBoardNameError();
      }

      throw error;
    }
  }

  async update(id: string, name: string): Promise<Board> {
    const repository = dataSource.getRepository(BoardEntity);

    try {

      const result = await repository.update({ id }, { name })

      if (result.affected === 0) {
        throw new BoardNotFoundError();
      }
      if (result.affected === undefined) {
        throw new Error(`Could not determine how many boards were updated`);
      }

      return { id, name };

    } catch (error) {

      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === "23505"
      ) {
        throw new DuplicateBoardNameError();
      }

      throw error;
    }

  }


  async delete(id: string): Promise<void> {
    const repository = dataSource.getRepository(BoardEntity);

    const result = await repository.delete({ id })

    if (result.affected === 0) {
      throw new BoardNotFoundError();
    }
    if (result.affected === undefined) {
      throw new Error(`Could not determine how many boards were deleted`);
    }

  }

  async getWithTasks(id: string): Promise<BoardWithTasks> {
    const boardRepository = dataSource.getRepository(BoardEntity);
    const taskRepository = dataSource.getRepository(TaskEntity);

    const board = await boardRepository.findOneBy({ id });
    if (board === null) {
      throw new BoardNotFoundError();
    }

    const tasks = await taskRepository.find({
      where: { boardId: id },
      order: { name: "ASC" },
    });

    return {
      id: board.id,
      name: board.name,
      tasks: tasks.map(function toTaskSummary (task) {
        return { id: task.id, name: task.name, state: task.state };
      }),
    };
  }

}



