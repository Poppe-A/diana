import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyLog } from './daily-log.entity';
import { DailyLogService } from './daily-log.service';
import { DailyLogController } from './daily-log.controller';
import { UserMetricModule } from '../user-metric/user-metric.module';

@Module({
  imports: [TypeOrmModule.forFeature([DailyLog]), UserMetricModule],
  controllers: [DailyLogController],
  providers: [DailyLogService],
})
export class DailyLogModule {}
