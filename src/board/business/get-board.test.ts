import { describe, it, expect, vi, beforeEach } from "vitest";
import { getBoard } from "./get-board";
import { BoardDoesNotExistError } from "./update-board";
import { BoardNotFoundError } from "../persistence/boards-persistence";

const mocks = vi.hoisted(() => {
    return {
        getWithTasks: vi.fn(),
    };
});

vi.mock("../persistence/boards-persistence", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../persistence/boards-persistence")>();
    return {
        ...actual,
        BoardsPersistence: class {
            getWithTasks = mocks.getWithTasks;
        },
    };
});

const boardId = "c5e48928-a1a3-40fd-9a86-9972be60689b";

describe("getBoard", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("returns the board with its tasks", async () => {
        const boardAndTasks = {
            id: boardId,
            name: "Board 1",
            tasks: [
                { id: "task-1", name: "Task 1", state: "TO_DO" },
                { id: "task-2", name: "Task 2", state: "DONE" },
            ],
        };
        mocks.getWithTasks.mockResolvedValue(boardAndTasks);

        const result = await getBoard(boardId);

        expect(result).toEqual(boardAndTasks);
        expect(mocks.getWithTasks).toHaveBeenCalledWith(boardId);
    });

    it("returns the board without tasks", async () => {
        const boardAndTasks = {
            id: boardId,
            name: "Board 1",
            tasks: [],
        };
        mocks.getWithTasks.mockResolvedValue(boardAndTasks);

        const result = await getBoard(boardId);

        expect(result).toEqual(boardAndTasks);
        expect(mocks.getWithTasks).toHaveBeenCalledWith(boardId);
    });

    it("rejects when the board does not exist", async () => {
        mocks.getWithTasks.mockRejectedValue(new BoardNotFoundError());

        await expect(getBoard(boardId)).rejects.toThrow(BoardDoesNotExistError);
    });

    it("rethrows an unexpected error", async () => {
        mocks.getWithTasks.mockRejectedValue(new Error("Unexpected"));

        await expect(getBoard(boardId)).rejects.toThrow("Unexpected");
    });

});