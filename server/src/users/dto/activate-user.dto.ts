import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ActivateUserDto {
  @IsString()
  @IsNotEmpty()
  activation_token: string;

  @IsString()
  @IsNotEmpty()
  login: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

