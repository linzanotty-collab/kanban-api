import { MigrationInterface, QueryRunner } from "typeorm";

export class RenameTodoState1795536600719 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."tasks_state_enum" RENAME VALUE 'TODO' TO 'TO_DO'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."tasks_state_enum" RENAME VALUE 'TO_DO' TO 'TODO'`);
    }

}
