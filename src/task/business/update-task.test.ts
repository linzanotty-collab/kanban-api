import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateTask, InvalidTaskStateError, InvalidTaskTransitionError, TaskDoesNotExistError, TaskStateConflictError } from "./update-task";
import { TaskNotFoundError, TaskStateChangedError } from "../persistence/tasks-persistence";

const mocks = vi.hoisted(() => {
  return {
    getTask: vi.fn(),
    updateTasksState: vi.fn(),
  };
});

vi.mock("../persistence/tasks-persistence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../persistence/tasks-persistence")>();
  return {
    ...actual,
    TaskPersistence: class {
      getTask = mocks.getTask;
      updateTasksState = mocks.updateTasksState;
    },
  };
});

const taskId = "c5e48928-a1a3-40fd-9a86-9972be60688b";

describe("updateTask", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("moves a task from TO_DO to IN_PROGRESS", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "TO_DO" });
    mocks.updateTasksState.mockResolvedValue({ id: taskId, name: "Task 1", state: "IN_PROGRESS" });

    const result = await updateTask(taskId, "IN_PROGRESS");

    expect(result.state).toBe("IN_PROGRESS");
  });

  it("moves a task from IN_PROGRESS to DONE", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "IN_PROGRESS" });
    mocks.updateTasksState.mockResolvedValue({ id: taskId, name: "Task 1", state: "DONE" });

    const result = await updateTask(taskId, "DONE");

    expect(result.state).toBe("DONE");
  });

  it("rejects TO_DO to DONE", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "TO_DO" });

    await expect(updateTask(taskId, "DONE")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects DONE to IN_PROGRESS", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "DONE" });

    await expect(updateTask(taskId, "IN_PROGRESS")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects DONE to TO_DO", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "DONE" });

    await expect(updateTask(taskId, "TO_DO")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects IN_PROGRESS to TO_DO", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "IN_PROGRESS" });

    await expect(updateTask(taskId, "TO_DO")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects TO_DO to TO_DO", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "TO_DO" });

    await expect(updateTask(taskId, "TO_DO")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects IN_PROGRESS to IN_PROGRESS", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "IN_PROGRESS" });

    await expect(updateTask(taskId, "IN_PROGRESS")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects DONE to DONE", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "DONE" });

    await expect(updateTask(taskId, "DONE")).rejects.toThrow(InvalidTaskTransitionError);
  });

  it("rejects a state that does not exist", async () => {
    await expect(updateTask(taskId, "BLOCKED")).rejects.toThrow(InvalidTaskStateError);
  });

  it("rejects a state that is not a string", async () => {
    await expect(updateTask(taskId, 123)).rejects.toThrow(InvalidTaskStateError);
  });

  it("fails when the task does not exist", async () => {
    mocks.getTask.mockRejectedValue(new TaskNotFoundError());

    await expect(updateTask(taskId, "IN_PROGRESS")).rejects.toThrow(TaskDoesNotExistError);
  });

  it("fails when another request changed the state in the meantime", async () => {
    mocks.getTask.mockResolvedValue({ id: taskId, name: "Task 1", state: "TO_DO" });
    mocks.updateTasksState.mockRejectedValue(new TaskStateChangedError());

    await expect(updateTask(taskId, "IN_PROGRESS")).rejects.toThrow(TaskStateConflictError);
  });
});