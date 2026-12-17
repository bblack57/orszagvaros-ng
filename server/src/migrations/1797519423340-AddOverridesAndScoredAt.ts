import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOverridesAndScoredAt1797519423340 implements MigrationInterface {
    name = 'AddOverridesAndScoredAt1797519423340'

    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`ALTER TABLE "rounds" ADD "scored_at" TIMESTAMP WITH TIME ZONE`);
      await queryRunner.query(`ALTER TABLE "round_answers" ADD "overrides" jsonb NOT NULL DEFAULT '{}'`);
      await queryRunner.query(`UPDATE "rounds" SET "scored_at" = "ended_at" WHERE "status" = 'finished'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`ALTER TABLE "round_answers" DROP COLUMN "overrides"`);
      await queryRunner.query(`ALTER TABLE "rounds" DROP COLUMN "scored_at"`);
    }

}
