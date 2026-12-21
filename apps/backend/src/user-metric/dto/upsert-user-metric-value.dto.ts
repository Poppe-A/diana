import { IsInt, Max, Min } from 'class-validator';

export class UpsertUserMetricValueDto {
  @IsInt()
  metricId!: number;

  @IsInt()
  @Min(0)
  @Max(10)
  level!: number;
}
