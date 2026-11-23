import { BoardsPersistence, DuplicateBoardNameError, BoardNotFoundError } from "../persistence/boards-persistence"
import { InvalidBoardNameError, BoardNameAlreadyExistsError } from "./create-board"

export class BoardDoesNotExistError extends Error { }

export async function updateBoard(id: string, name: unknown) {
  if (typeof name !== "string") {
    throw new InvalidBoardNameError("Invalid name")
  }

  const cleanName = name.trim();

  if (cleanName === "") {
    throw new InvalidBoardNameError("Invalid name")
  }

  if (cleanName.length > 150) {
    throw new InvalidBoardNameError("Invalid name")
  }

  const boardsPersistence = new BoardsPersistence();

  try {
    const updatedBoard = await boardsPersistence.update(id, cleanName);
    return updatedBoard;

  } catch (error) {

    if (error instanceof DuplicateBoardNameError) {
      throw new BoardNameAlreadyExistsError("This board name already exists.");
    }
    if (error instanceof BoardNotFoundError) {
      throw new BoardDoesNotExistError("This board doesn't exist");
    }

    throw error;
  }

} 
