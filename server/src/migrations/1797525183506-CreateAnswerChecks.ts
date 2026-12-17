import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAnswerChecks1797525183506 implements MigrationInterface {
    name = 'CreateAnswerChecks1797525183506'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "answer_checks" ("language" character varying(5) NOT NULL, "category" character varying(20) NOT NULL, "answer" character varying(50) NOT NULL, "valid" boolean NOT NULL, "source" character varying(20) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_e7bb76acb250d3ad56f89185659" PRIMARY KEY ("language", "category", "answer"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "answer_checks"`);
    }

}
