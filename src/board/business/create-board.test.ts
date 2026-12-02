import { describe, it, expect, vi, beforeEach } from "vitest";
import { InvalidBoardNameError, BoardNameAlreadyExistsError, createBoard } from "./create-board";
import { DuplicateBoardNameError } from "../persistence/boards-persistence";



const mocks = vi.hoisted(() => {
  return {
    create: vi.fn(),
  };
});

vi.mock("../persistence/boards-persistence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../persistence/boards-persistence")>();
  return {
    ...actual,
    BoardsPersistence: class {
      create = mocks.create;
    },
  };
});

const boardId = "c5e48928-a1a3-40fd-9a86-9972be60689b";
const largeName = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
const correctName = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"


describe("createBoard", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("create board successfully without spaces", async () => {
    mocks.create.mockResolvedValue({ id: boardId, name: "Board 1" });

    const result = await createBoard("Board 1");

    expect(result.name).toBe("Board 1");
  });

  it("create board successfully whith spaces", async () => {
    mocks.create.mockResolvedValue({ id: boardId, name: "Board 1" });

    const result = await createBoard(" Board 1 ");

    expect(result.name).toBe("Board 1");

    expect(mocks.create).toHaveBeenCalledWith("Board 1");
  });

    it("create board successfully with 150 characters", async () => {
    mocks.create.mockResolvedValue({ id: boardId, name: correctName });

    const result = await createBoard(correctName);

    expect(result.name).toBe(correctName);
    
    expect(mocks.create).toHaveBeenCalledWith(correctName);
   });


  it("rejects a create when the name is not a string", async () => {
    await expect(createBoard(123)).rejects.toThrow(InvalidBoardNameError);
  });
  
    it("rejects a create when the name is larger than 150 characters", async () => {
    await expect(createBoard(largeName)).rejects.toThrow(InvalidBoardNameError);
  });

    it("rejects a create when the name is empty", async () => {
    await expect(createBoard("")).rejects.toThrow(InvalidBoardNameError);
  });

    it("rejects a create when the name is space only", async () => {
    await expect(createBoard("  ")).rejects.toThrow(InvalidBoardNameError);
  });

    it("rejects a create when the name are duplicated", async () => {
        mocks.create.mockRejectedValue ( new DuplicateBoardNameError());

    await expect(createBoard("Board 2")).rejects.toThrow(BoardNameAlreadyExistsError);
  });

});