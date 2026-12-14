import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRoomName1797269090937 implements MigrationInterface {
    name = 'AddRoomName1797269090937'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "rooms" ADD "name" character varying(40)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "rooms" DROP COLUMN "name"`);
    }

}
