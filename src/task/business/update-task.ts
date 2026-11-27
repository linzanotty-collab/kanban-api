import { TaskPersistence, TaskNotFoundError, TaskStateChangedError } from "../persistence/tasks-persistence";
import { TaskState } from "../persistence/task-entity";

export class InvalidTaskStateError extends Error { }

export class TaskDoesNotExistError extends Error { }

export class InvalidTaskTransitionError extends Error { }

export class TaskStateConflictError extends Error { }

const allowedNextState: Record<TaskState, TaskState | null> = {
  TO_DO:       "IN_PROGRESS",
  IN_PROGRESS: "DONE",
  DONE:         null,
};


export async function updateTask(id: string, newState: unknown) {
  if (typeof newState !== "string") {
    throw new InvalidTaskStateError("Invalid task status: the value must be: TO_DO, IN_PROGRESS, DONE")
  }

  const validStates: TaskState[] = ["TO_DO", "IN_PROGRESS", "DONE"];

  if (!validStates.includes(newState as TaskState)) {
    throw new InvalidTaskStateError("Invalid task status: the value must be: TO_DO, IN_PROGRESS, DONE")
  } 

  const taskPersistence = new TaskPersistence();

  try {
    const currentTask = await taskPersistence.getTask(id);
    if (allowedNextState[currentTask.state] !== newState ){
      throw new InvalidTaskTransitionError("Invalid transition status they would must be: TO_DO => IN_PROGRESS => DONE");
    }

    const updatedTask = await taskPersistence.updateTasksState(id, currentTask.state, newState as TaskState);
    return updatedTask;

  } catch (error) {

    if (error instanceof TaskNotFoundError) {
      throw new TaskDoesNotExistError("This task doesn't exist");
    }
    if (error instanceof TaskStateChangedError) {
      throw new TaskStateConflictError("The task state was changed by another request");
    }

    throw error;
  }

} 