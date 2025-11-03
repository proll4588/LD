import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
  @ValidateIf((o) => o.login !== undefined && o.login !== null && o.login !== '')
  @IsString()
  @IsNotEmpty()
  login?: string;

  @ValidateIf((o) => o.password !== undefined && o.password !== null && o.password !== '')
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password?: string; // Опционально - если не указан, генерируется инвайт-код

  @IsString()
  @IsNotEmpty()
  first_name: string;

  @IsString()
  @IsNotEmpty()
  last_name: string;

  @IsString()
  @IsOptional()
  middle_name?: string;

  @ValidateIf((o) => o.email !== undefined && o.email !== null && o.email !== '')
  @IsEmail()
  @IsNotEmpty()
  email?: string;

  @IsString()
  @IsOptional()
  phone_number?: string;

  @IsEnum(Role)
  @IsNotEmpty()
  role: Role;
}
