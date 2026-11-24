import { BoardsPersistence, BoardNotFoundError } from "../persistence/boards-persistence"
import { BoardDoesNotExistError } from "./update-board";

export async function getBoard(id: string) {

  const boardsPersistence = new BoardsPersistence();

  try {
    const board = await boardsPersistence.getWithTasks(id);
    return board;

  } catch (error) {

    if (error instanceof BoardNotFoundError) {
      throw new BoardDoesNotExistError("This board doesn't exist");
    }

    throw error;
  }

} 

