import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("boards")
export class BoardEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({length: 150 })
  name!: string
}