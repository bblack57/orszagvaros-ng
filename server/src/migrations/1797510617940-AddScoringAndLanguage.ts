import { MigrationInterface, QueryRunner } from "typeorm";

export class AddScoringAndLanguage1797510617940 implements MigrationInterface {
    name = 'AddScoringAndLanguage1797510617940'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "rooms" ADD "language" character varying(5) NOT NULL DEFAULT 'hu'`);
        await queryRunner.query(`ALTER TABLE "round_answers" ADD "scores" jsonb`);
        await queryRunner.query(`ALTER TABLE "round_answers" ADD "total" real`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "round_answers" DROP COLUMN "total"`);
        await queryRunner.query(`ALTER TABLE "round_answers" DROP COLUMN "scores"`);
        await queryRunner.query(`ALTER TABLE "rooms" DROP COLUMN "language"`);
    }

}
