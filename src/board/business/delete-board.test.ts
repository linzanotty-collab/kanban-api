import { describe, it, expect, vi, beforeEach } from "vitest";
import { deleteBoard } from "./delete-board";
import { BoardDoesNotExistError } from "./update-board";
import { BoardNotFoundError } from "../persistence/boards-persistence";

const mocks = vi.hoisted(() => {
  return {
    delete: vi.fn(),
  };
});

vi.mock("../persistence/boards-persistence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../persistence/boards-persistence")>();
  return {
    ...actual,
    BoardsPersistence: class {
      delete = mocks.delete;
    },
  };
});

const boardId = "c5e48928-a1a3-40fd-9a86-9972be60689b";

describe("deleteBoard", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("deletes the board successfully", async () => {
    mocks.delete.mockResolvedValue(undefined);

    await deleteBoard(boardId);

    expect(mocks.delete).toHaveBeenCalledWith(boardId);
  });

  it("rejects when the board does not exist", async () => {
    mocks.delete.mockRejectedValue(new BoardNotFoundError());

    await expect(deleteBoard(boardId)).rejects.toThrow(BoardDoesNotExistError);
  });

  it("rethrows an unexpected error", async () => {
    mocks.delete.mockRejectedValue(new Error("Unexpected"));

    await expect(deleteBoard(boardId)).rejects.toThrow("Unexpected");
  });
});