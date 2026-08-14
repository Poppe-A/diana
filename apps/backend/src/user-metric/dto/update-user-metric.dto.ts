import { IsBoolean } from 'class-validator';

export class UpdateUserMetricDto {
  @IsBoolean()
  enabled!: boolean;
}
