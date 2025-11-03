
import { IsInt, IsEnum, IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { AttendanceStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class AttendanceUpdateDto {
  @IsInt()
  @Type(() => Number)
  studentId: number;

  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateLessonAttendanceDto {
  @IsInt()
  @Type(() => Number)
  scheduleId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceUpdateDto)
  updates: AttendanceUpdateDto[];
}
