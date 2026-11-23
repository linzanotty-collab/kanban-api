import { BoardsPersistence, DuplicateBoardNameError } from "../persistence/boards-persistence"

export class InvalidBoardNameError extends Error { }

export class BoardNameAlreadyExistsError extends Error { }

export async function createBoard(name: unknown) {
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
    const createdBoard = await boardsPersistence.create(cleanName);
    return createdBoard;

  } catch (error) {

    if (error instanceof DuplicateBoardNameError) {
      throw new BoardNameAlreadyExistsError("This board name already exists.");
    }

    throw error;
  }

} 
