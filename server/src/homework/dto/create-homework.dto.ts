import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateHomeworkDto {
  @IsInt()
  @Type(() => Number)
  schedule_id: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsInt()
  @Type(() => Number)
  @IsOptional()
  next_lesson_schedule_id?: number;

  @IsUrl()
  @IsOptional()
  attachment_url?: string;
}
