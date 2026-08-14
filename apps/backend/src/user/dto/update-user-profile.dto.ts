import { IsDateString, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { USER_SEX_VALUES, UserSex } from '../user-sex.enum';

export class UpdateUserProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  firstName?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string | null;

  @IsOptional()
  @IsDateString()
  birthDate?: string | null;

  @IsOptional()
  @IsIn(USER_SEX_VALUES)
  sex?: UserSex;
}
