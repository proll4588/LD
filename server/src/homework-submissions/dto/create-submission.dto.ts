import { IsInt, IsOptional, IsString, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubmissionDto {
  @IsInt()
  @Type(() => Number)
  homework_id: number;

  @IsString()
  @IsOptional()
  content?: string;

  @IsUrl()
  @IsOptional()
  attachment_url?: string;
}
