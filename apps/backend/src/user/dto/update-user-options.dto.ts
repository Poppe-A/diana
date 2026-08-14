import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateUserOptionsDto {
  @IsOptional()
  @IsBoolean()
  trackPeriod?: boolean;

  @IsOptional()
  @IsBoolean()
  trackAnxiety?: boolean;

  @IsOptional()
  @IsBoolean()
  trackSleep?: boolean;

  @IsOptional()
  @IsBoolean()
  trackRestingHeartRate?: boolean;

  @IsOptional()
  @IsBoolean()
  trackWeight?: boolean;
}
