import { describe, it, expect, vi, beforeEach } from "vitest";
import { InvalidTaskNameError, TaskNameAlreadyExistsError, createTask  } from "./create-task";
import { DuplicateTaskNameError } from "../persistence/tasks-persistence";
import { BoardNotFoundError } from "../../board/persistence/boards-persistence";
import { BoardDoesNotExistError } from "../../board/business/update-board";


const mocks = vi.hoisted(() => {
  return {
    create: vi.fn(),
  };
});

vi.mock("../persistence/tasks-persistence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../persistence/tasks-persistence")>();
  return {
    ...actual,
    TaskPersistence: class {
      create = mocks.create;
    },
  };
});

const fakeBoardId = "c5e48928-a1a3-40fd-9a86-9972be60689b";
const taskId = "0ef27073-ef35-4e0a-8197-606ed4b0c3ce";
const largeName = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
const correctName = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

describe("createTask", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("create tasks successfully without spaces", async () => {
    mocks.create.mockResolvedValue({ id: taskId, name: "Task 1", state: "TO_DO"  });

    const result = await createTask(fakeBoardId, "Task 1");

    expect(result.state).toBe("TO_DO");
  });

    it("create tasks successfully with spaces", async () => {
    mocks.create.mockResolvedValue({ id: taskId, name: "Task 1", state: "TO_DO"  });

    const result = await createTask(fakeBoardId, " Task 1 ");

    expect(result.state).toBe("TO_DO");

    expect(mocks.create).toHaveBeenCalledWith(fakeBoardId, "Task 1");
  });

    it("create tasks successfully with 150 characters", async () => {
    mocks.create.mockResolvedValue({ id: taskId, name: correctName, state: "TO_DO"  });

    const result = await createTask(fakeBoardId, correctName);

    expect(result.state).toBe("TO_DO");
  });

  it("rejects a create when the name is not a string", async () => {
    await expect(createTask(fakeBoardId, 123)).rejects.toThrow(InvalidTaskNameError);
  });
  
    it("rejects a create when the name is larger than 150 characters", async () => {
    await expect(createTask(fakeBoardId, largeName)).rejects.toThrow(InvalidTaskNameError);
  });

    it("rejects a create when the name is empty", async () => {
    await expect(createTask(fakeBoardId, "")).rejects.toThrow(InvalidTaskNameError);
  });

    it("rejects a create when the name is space only", async () => {
    await expect(createTask(fakeBoardId, "  ")).rejects.toThrow(InvalidTaskNameError);
  });

    it("rejects a create when the name are duplicated", async () => {
        mocks.create.mockRejectedValue ( new DuplicateTaskNameError());

    await expect(createTask(fakeBoardId, "Task 2")).rejects.toThrow(TaskNameAlreadyExistsError);
  });

    it("rejects a create when the board are not exist", async () => {
        mocks.create.mockRejectedValue ( new BoardNotFoundError());

    await expect(createTask(fakeBoardId, "Task 2")).rejects.toThrow(BoardDoesNotExistError);
  });

});