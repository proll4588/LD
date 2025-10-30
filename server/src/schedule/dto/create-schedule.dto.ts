import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateScheduleDto {
  @IsInt()
  @Type(() => Number)
  assignment_id: number;

  @IsDateString()
  @IsNotEmpty()
  lesson_date: string;

  @IsInt()
  @Type(() => Number)
  lesson_number: number;

  @IsString()
  @IsOptional()
  room_number?: string;

  @IsString()
  @IsOptional()
  lesson_topic?: string;
}