
import { IsInt, IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateHomeworkGradeDto {
  @IsInt()
  @IsNotEmpty()
  homeworkSubmissionId: number;

  @IsString()
  @IsNotEmpty()
  gradeValue: string;

  @IsString()
  @IsOptional()
  comment?: string;
}
