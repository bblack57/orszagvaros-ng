import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRounds1797435165234 implements MigrationInterface {
    name = 'CreateRounds1797435165234'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."round_status" AS ENUM('spinning', 'playing', 'finished')`);
        await queryRunner.query(`CREATE TABLE "rounds" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "room_id" uuid NOT NULL, "number" integer NOT NULL, "spinner_id" uuid NOT NULL, "letter" character varying(2), "status" "public"."round_status" NOT NULL DEFAULT 'spinning', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "started_at" TIMESTAMP WITH TIME ZONE, "ended_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "UQ_01e2dcec12b7a27df883869995e" UNIQUE ("room_id", "number"), CONSTRAINT "PK_9d254884a20817016e2f877c7e7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "round_answers" ("round_id" uuid NOT NULL, "user_id" uuid NOT NULL, "answers" jsonb NOT NULL, "submitted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_10cc193d6f80b3a568216bfbf61" PRIMARY KEY ("round_id", "user_id"))`);
        await queryRunner.query(`ALTER TABLE "rounds" ADD CONSTRAINT "FK_78ca95595166973ea92cfa3e10d" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "rounds" ADD CONSTRAINT "FK_371e8f7d43cc8146ba16d284a99" FOREIGN KEY ("spinner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "round_answers" ADD CONSTRAINT "FK_b47718473e7bf5e096b94b34730" FOREIGN KEY ("round_id") REFERENCES "rounds"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "round_answers" ADD CONSTRAINT "FK_4c668d92b2c0549ef55dce12fa5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "round_answers" DROP CONSTRAINT "FK_4c668d92b2c0549ef55dce12fa5"`);
        await queryRunner.query(`ALTER TABLE "round_answers" DROP CONSTRAINT "FK_b47718473e7bf5e096b94b34730"`);
        await queryRunner.query(`ALTER TABLE "rounds" DROP CONSTRAINT "FK_371e8f7d43cc8146ba16d284a99"`);
        await queryRunner.query(`ALTER TABLE "rounds" DROP CONSTRAINT "FK_78ca95595166973ea92cfa3e10d"`);
        await queryRunner.query(`DROP TABLE "round_answers"`);
        await queryRunner.query(`DROP TABLE "rounds"`);
        await queryRunner.query(`DROP TYPE "public"."round_status"`);
    }

}
