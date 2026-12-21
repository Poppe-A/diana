import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { PeriodFlowLevel } from '../period-flow-level.enum';
import { UpsertUserMetricValueDto } from '../../user-metric/dto/upsert-user-metric-value.dto';
import { MAX_USER_METRICS } from '../../user-metric/user-metric.types';

const PERIOD_FLOW_LEVEL_NUMBERS: PeriodFlowLevel[] = [
  PeriodFlowLevel.VeryLight,
  PeriodFlowLevel.Light,
  PeriodFlowLevel.Medium,
  PeriodFlowLevel.Heavy,
  PeriodFlowLevel.VeryHeavy,
];

export class UpsertDailyLogDto {
  /** 0 = très mauvais, 5 = neutre, 10 = excellent */
  @IsInt()
  @Min(0)
  @Max(10)
  sensation!: number;

  @IsOptional()
  @IsString()
  comment?: string;

  @IsBoolean()
  isPeriodDay!: boolean;

  /** 0 = aucune anxiété … 10 = très forte */
  @IsInt()
  @Min(0)
  @Max(10)
  anxietyLevel!: number;

  /** 0 = très mauvais … 10 = excellent */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  sleepQuality?: number;

  /** Fréquence cardiaque au repos (bpm) */
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsInt()
  @Min(30)
  @Max(220)
  restingHeartRate?: number | null;

  /** Poids en kilogrammes */
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? value : Number(value)))
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(20)
  @Max(300)
  weightKg?: number | null;

  @ValidateIf((o: UpsertDailyLogDto) => o.isPeriodDay === true)
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? undefined : value))
  @IsInt()
  @IsIn(PERIOD_FLOW_LEVEL_NUMBERS)
  periodFlow?: PeriodFlowLevel;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_USER_METRICS)
  @ValidateNested({ each: true })
  @Type(() => UpsertUserMetricValueDto)
  metricValues?: UpsertUserMetricValueDto[];
}
