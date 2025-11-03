import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { ActivateUserDto } from './dto/activate-user.dto';

@Controller('activation')
export class ActivationController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Проверить инвайт-код
   * GET /activation/validate/:token
   */
  @Get('validate/:token')
  async validateToken(@Param('token') token: string) {
    const user = await this.usersService.validateActivationToken(token);
    return {
      valid: true,
      first_name: user.first_name,
      last_name: user.last_name,
      middle_name: user.middle_name,
      email: user.email,
      role: user.role,
    };
  }

  /**
   * Активировать аккаунт
   * POST /activation/activate
   */
  @Post('activate')
  async activate(@Body() activateUserDto: ActivateUserDto) {
    const user = await this.usersService.activateUser(
      activateUserDto.activation_token,
      activateUserDto.login,
      activateUserDto.password,
    );

    // Возвращаем пользователя без пароля
    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

