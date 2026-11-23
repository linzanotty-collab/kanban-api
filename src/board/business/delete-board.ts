import { BoardsPersistence, BoardNotFoundError } from "../persistence/boards-persistence"
import { BoardDoesNotExistError } from "./update-board"


export async function deleteBoard(id: string) {

  const boardsPersistence = new BoardsPersistence();

  try {
    await boardsPersistence.delete(id);

  } catch (error) {

    if (error instanceof BoardNotFoundError) {
      throw new BoardDoesNotExistError("This board doesn't exist");
    }

    throw error;
  }

} 
