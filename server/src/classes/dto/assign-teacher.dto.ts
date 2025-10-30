import { IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class AssignTeacherDto {
  @IsInt()
  @Type(() => Number)
  teacher_id: number;

  @IsInt()
  @Type(() => Number)
  subject_id: number;
}
