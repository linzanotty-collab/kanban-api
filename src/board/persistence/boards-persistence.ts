import { dataSource } from "../../common/dataSource";
import { BoardEntity } from "./board-entity";
import { QueryFailedError } from "typeorm";


export type boards = {id: string, name: string };

export class DuplicateNameError extends Error {}

export class BoardsPersistence {
  async create(name: string): Promise<boards> {
    const repository = dataSource.getRepository(BoardEntity); 
    
        try {
          const saved = await repository.save({ name })
          return {id: saved.id, name: saved.name };

        } catch (error){

          if (error instanceof QueryFailedError && (error.driverError as { code?: string}).code ==="23505"
          ) {
            throw new DuplicateNameError();
          }

          throw error;
        }
    }

}