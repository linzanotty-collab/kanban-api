import "reflect-metadata";
import { DataSource } from "typeorm";
import {requiredSetting} from "./config"
import {BoardEntity} from "../board/persistence/board-entity"
import {TaskEntity} from "../task/persistence/task-entity"


export const dataSource = new DataSource({
  type: "postgres",
  host:  requiredSetting ("DB_HOST"),
  port: Number (requiredSetting ("DB_PORT")),
  username: requiredSetting ("DB_USER"),
  password: requiredSetting ("DB_PASSWORD"),
  database:  requiredSetting ("DB_NAME"),
  entities: [BoardEntity, TaskEntity],
  migrations: ["src/migrations/*.ts"],
});