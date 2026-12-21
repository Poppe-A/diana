import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddDailyLogHeartRateAndWeight1770600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'daily_logs',
      new TableColumn({
        name: 'restingHeartRate',
        type: 'smallint',
        unsigned: true,
        isNullable: true,
        comment: 'Fréquence cardiaque au repos (bpm)',
      }),
    );
    await queryRunner.addColumn(
      'daily_logs',
      new TableColumn({
        name: 'weightKg',
        type: 'decimal',
        precision: 5,
        scale: 1,
        isNullable: true,
        comment: 'Poids en kilogrammes',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('daily_logs', 'weightKg');
    await queryRunner.dropColumn('daily_logs', 'restingHeartRate');
  }
}
