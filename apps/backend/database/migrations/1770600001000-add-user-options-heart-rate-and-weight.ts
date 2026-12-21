import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddUserOptionsHeartRateAndWeight1770600001000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'user_options',
      new TableColumn({
        name: 'trackRestingHeartRate',
        type: 'boolean',
        default: true,
        isNullable: false,
      }),
    );
    await queryRunner.addColumn(
      'user_options',
      new TableColumn({
        name: 'trackWeight',
        type: 'boolean',
        default: true,
        isNullable: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('user_options', 'trackWeight');
    await queryRunner.dropColumn('user_options', 'trackRestingHeartRate');
  }
}
