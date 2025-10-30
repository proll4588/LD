import { IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class EnrollStudentDto {
  @IsInt()
  @Type(() => Number)
  student_id: number;
}
