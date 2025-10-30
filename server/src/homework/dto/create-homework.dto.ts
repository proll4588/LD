import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateHomeworkDto {
  @IsInt()
  @Type(() => Number)
  schedule_id: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDateString()
  @IsNotEmpty()
  due_date: string;

  @IsUrl()
  @IsOptional()
  attachment_url?: string;
}