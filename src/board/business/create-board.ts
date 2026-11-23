import {BoardsPersistence, DuplicateNameError} from "../persistence/boards-persistence"

export class InvalidBoardNameError extends Error {}

export class NameExistsError extends Error {}

export async function createBoard (name: unknown) {
    if (typeof name !== "string"){
        throw new InvalidBoardNameError("Invalid name")
    }

    const cleanName = name.trim();

    if (cleanName === ""){
       throw new InvalidBoardNameError("Invalid name")
    }

    if (cleanName.length > 150 ){
        throw new InvalidBoardNameError("Invalid name")
    }

    const persistanceName = new BoardsPersistence();
   
        try {
           const validatePersistanceName  = await persistanceName.create(cleanName);
          return validatePersistanceName;

        } catch (error){

          if (error instanceof DuplicateNameError)
           {
            throw new NameExistsError("This board name already exists.");
          }

          throw error;
        }

} 
