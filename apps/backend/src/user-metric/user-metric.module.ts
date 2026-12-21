import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserMetric } from './user-metric.entity';
import { UserMetricValue } from './user-metric-value.entity';
import { UserMetricService } from './user-metric.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserMetric, UserMetricValue])],
  providers: [UserMetricService],
  exports: [UserMetricService],
})
export class UserMetricModule {}
