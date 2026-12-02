import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateBoard, BoardDoesNotExistError } from "./update-board";
import { InvalidBoardNameError, BoardNameAlreadyExistsError } from "./create-board";
import { DuplicateBoardNameError, BoardNotFoundError } from "../persistence/boards-persistence";


const mocks = vi.hoisted(() => {
  return {
    update: vi.fn(),
  };
});

vi.mock("../persistence/boards-persistence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../persistence/boards-persistence")>();
  return {
    ...actual,
    BoardsPersistence: class {
      update = mocks.update;
    },
  };
});

const boardId = "c5e48928-a1a3-40fd-9a86-9972be60689b";
const largeName = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
const correctName = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"


describe("updateBoard", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("update board successfully without spaces", async () => {
    mocks.update.mockResolvedValue({ id: boardId, name: "Board updated" });

    const result = await updateBoard(boardId, "Board updated");

    expect(result.name).toBe("Board updated");
  });

  it("update board successfully whith spaces", async () => {
    mocks.update.mockResolvedValue({ id: boardId, name: "Board updated" });

    const result = await updateBoard(boardId, " Board updated ");

    expect(result.name).toBe("Board updated");

    expect(mocks.update).toHaveBeenCalledWith(boardId, "Board updated");
  });

    it("update board successfully with 150 characters", async () => {
    mocks.update.mockResolvedValue({ id: boardId, name: correctName });

    const result = await updateBoard(boardId, correctName);

    expect(result.name).toBe(correctName);
    
    expect(mocks.update).toHaveBeenCalledWith(boardId, correctName);
   });


  it("rejects a update when the name is not a string", async () => {
    await expect(updateBoard(boardId, 123)).rejects.toThrow(InvalidBoardNameError);
  });
  
    it("rejects a update when the name is larger than 150 characters", async () => {
    await expect(updateBoard(boardId, largeName)).rejects.toThrow(InvalidBoardNameError);
  });

    it("rejects a update when the name is empty", async () => {
    await expect(updateBoard(boardId, "")).rejects.toThrow(InvalidBoardNameError);
  });

    it("rejects a update when the name is space only", async () => {
    await expect(updateBoard(boardId, "  ")).rejects.toThrow(InvalidBoardNameError);
  });

    it("rejects a update when the name are duplicated", async () => {
        mocks.update.mockRejectedValue ( new DuplicateBoardNameError());

    await expect(updateBoard(boardId, "Board 2")).rejects.toThrow(BoardNameAlreadyExistsError);
  });

      it("rejects a update when the boardIs are not exist", async () => {
        mocks.update.mockRejectedValue ( new BoardNotFoundError());

    await expect(updateBoard(boardId, "Board 2")).rejects.toThrow(BoardDoesNotExistError);
  });

});