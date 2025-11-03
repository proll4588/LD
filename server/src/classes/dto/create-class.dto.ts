import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PeriodType } from '@prisma/client';

export class CreateClassDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Type(() => Number)
  academic_year_id: number;

  @IsInt()
  @Type(() => Number)
  main_teacher_id: number;

  @IsInt()
  @Type(() => Number)
  @IsOptional()
  @Min(1)
  @Max(12)
  max_lessons_per_day?: number;

  @IsEnum(PeriodType)
  @IsOptional()
  grading_mode?: PeriodType;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ClassPeriodInput)
  @IsOptional()
  periods?: ClassPeriodInput[];
}

export class ClassPeriodInput {
  @IsEnum(PeriodType)
  period_type: PeriodType;

  @IsInt()
  @Type(() => Number)
  index: number; // 1..4 или 1..2

  @IsString()
  start_date: string; // YYYY-MM-DD
}
