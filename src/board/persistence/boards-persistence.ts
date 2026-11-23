import { dataSource } from "../../common/dataSource";
import { BoardEntity } from "./board-entity";
import { QueryFailedError } from "typeorm";


export type Board = {id: string, name: string };

export class DuplicateBoardNameError extends Error {}

export class BoardsPersistence {
  async create(name: string): Promise<Board> {
    const repository = dataSource.getRepository(BoardEntity); 
    
        try {
          const saved = await repository.save({ name })
          return {id: saved.id, name: saved.name };

        } catch (error){

          if (error instanceof QueryFailedError && (error.driverError as { code?: string}).code ==="23505"
          ) {
            throw new DuplicateBoardNameError();
          }

          throw error;
        }
    }

}