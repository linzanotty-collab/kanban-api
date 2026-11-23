import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateBoardsTable1795376031348 implements MigrationInterface {
    name = 'CreateBoardsTable1795376031348'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "boards" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(150) NOT NULL, CONSTRAINT "PK_606923b0b068ef262dfdcd18f44" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "unique_name" ON "boards" (lower(btrim(name)))`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "unique_name"`);
        await queryRunner.query(`DROP TABLE "boards"`);
    }

}
