import { IsInt, IsNotEmpty, IsOptional, IsString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateScheduleTemplateDto {
  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  class_id: number;

  @IsInt()
  @Type(() => Number)
  @Min(1)
  @Max(7)
  @IsNotEmpty()
  day_of_week: number; // 1=Понедельник, 2=Вторник, ..., 7=Воскресенье

  @IsInt()
  @Type(() => Number)
  @Min(1)
  @IsNotEmpty()
  lesson_number: number;

  @IsInt()
  @Type(() => Number)
  @IsNotEmpty()
  assignment_id: number;

  @IsString()
  @IsOptional()
  room_number?: string;
}

