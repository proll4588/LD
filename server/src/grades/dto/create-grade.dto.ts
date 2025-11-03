import { IsDateString, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { GradeType } from '@prisma/client';

export class CreateGradeDto {
  @IsInt()
  @Type(() => Number)
  student_id: number;

  @IsInt()
  @Type(() => Number)
  subject_id: number;

  @IsInt()
  @Type(() => Number)
  teacher_id: number;

  @IsString()
  @IsNotEmpty()
  grade: string;

  @IsEnum(GradeType)
  @IsNotEmpty()
  grade_type: GradeType;

  @IsDateString()
  @IsNotEmpty()
  date: string;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  schedule_id?: number;
}