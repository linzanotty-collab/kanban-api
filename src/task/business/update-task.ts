import { TaskPersistence, TaskNotFoundError, TaskStateChangedError } from "../persistence/tasks-persistence";
import { TaskState } from "../persistence/task-entity";

export class InvalidTaskStateError extends Error { }

export class TaskDoesNotExistError extends Error { }

export class InvalidTaskTransitionError extends Error { }

export class TaskStateConflictError extends Error { }

export async function updateTask(id: string, newState: unknown) {
  if (typeof newState !== "string") {
    throw new InvalidTaskStateError("Invalid task status: the value must be: TO_DO, IN_PROGRESS, DONE")
  }

  const validStatusTask: TaskState[] = ["TO_DO", "IN_PROGRESS", "DONE"];

  if (!validStatusTask.includes(newState as TaskState)) {
    throw new InvalidTaskStateError("Invalid task status: the value must be: TO_DO, IN_PROGRESS, DONE")
  }


  const taskPersistence = new TaskPersistence();

  try {
    const createdTask = await taskPersistence.create(boardId, cleanName);
    return createdTask;

  } catch (error) {

    if (error instanceof DuplicateTaskNameError) {
      throw new TaskNameAlreadyExistsError("This task name already exists.");
    }
        if (error instanceof BoardNotFoundError) {
      throw new BoardDoesNotExistError("This board doesn't exist");
    }

    throw error;
  }

} 