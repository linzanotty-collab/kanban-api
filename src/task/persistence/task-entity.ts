import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { BoardEntity } from "../../board/persistence/board-entity";

export type TaskState = "TO_DO" | "IN_PROGRESS" | "DONE";

@Entity("tasks")
export class TaskEntity {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ length: 150 })
    name!: string;

    @Column({
        type: "enum",
        enum: ["TO_DO", "IN_PROGRESS", "DONE"],
        default: "TO_DO"
    })
    state!: TaskState;

    @ManyToOne(() => BoardEntity, { onDelete: "CASCADE", nullable: false })
    @JoinColumn({ name: "board_id" })
    board!: BoardEntity;

    @Column({ name: "board_id", type: "uuid" })
    boardId!: string;
}