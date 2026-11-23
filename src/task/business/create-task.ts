import { TaskPersistence, DuplicateTaskNameError } from "../persistence/tasks-persistence";
import { BoardNotFoundError } from "../../board/persistence/boards-persistence";
import { BoardDoesNotExistError } from "../../board/business/update-board";

export class TaskNameAlreadyExistsError extends Error { }

export class InvalidTaskNameError extends Error { }

export async function createTask(boardId: string, name: unknown) {
  if (typeof name !== "string") {
    throw new InvalidTaskNameError("Invalid task name")
  }

  const cleanName = name.trim();

  if (cleanName === "") {
    throw new InvalidTaskNameError("Invalid task name")
  }

  if (cleanName.length > 150) {
    throw new InvalidTaskNameError("Invalid task name")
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
