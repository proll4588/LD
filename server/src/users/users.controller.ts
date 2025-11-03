import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ForbiddenException,
  Query,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ActivateUserDto } from './dto/activate-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { IsParentOfStudentGuard } from '../auth/guards/is-parent-of-student.guard';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.admin)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll(
    @Query('role') role?: string,
    @Query('search') search?: string,
  ) {
    return this.usersService.findAll(role, search);
  }

  @Get(':id')
  @Roles(Role.admin, Role.student, Role.parent)
  @UseGuards(IsParentOfStudentGuard)
  async findOne(@Param('id') id: string, @Request() req: any) {
    // Студент может видеть только свою информацию
    if (req.user.role === Role.student && req.user.userId !== +id) {
      throw new ForbiddenException('You can only view your own information.');
    }
    
    // Родитель может видеть только информацию о своих детях (проверяется в IsParentOfStudentGuard)
    // Админ может видеть всё
    
    return this.usersService.findOne(+id);
  }

  // TODO: Move to a more appropriate controller or add specific guards
  @Get(':id/homework')
  @Roles(Role.admin, Role.student, Role.parent)
  @UseGuards(IsParentOfStudentGuard)
  getHomework(
    @Param('id') id: string,
    @Request() req: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    if (req.user.role === Role.student && req.user.userId !== +id) {
      throw new ForbiddenException('You can only view your own homework.');
    }
    return this.usersService.getHomeworkForStudent(+id, startDate, endDate);
  }

  // TODO: Move to a more appropriate controller or add specific guards
  @Get(':id/grades')
  @Roles(Role.admin, Role.student, Role.parent)
  @UseGuards(IsParentOfStudentGuard)
  getGrades(@Param('id') id: string, @Request() req: any) {
    if (req.user.role === Role.student && req.user.userId !== +id) {
      throw new ForbiddenException('You can only view your own grades.');
    }
    return this.usersService.getGradesForStudent(+id);
  }

  // TODO: Move to a more appropriate controller or add specific guards
  @Get(':id/schedule')
  @Roles(Role.admin, Role.student, Role.parent)
  @UseGuards(IsParentOfStudentGuard)
  getSchedule(@Param('id') id: string, @Request() req: any) {
    if (req.user.role === Role.student && req.user.userId !== +id) {
      throw new ForbiddenException('You can only view your own schedule.');
    }
    return this.usersService.getScheduleForStudent(+id);
  }

  @Get(':id/attendance')
  @Roles(Role.admin, Role.student, Role.parent)
  @UseGuards(IsParentOfStudentGuard)
  getAttendance(@Param('id') id: string, @Request() req: any) {
    if (req.user.role === Role.student && req.user.userId !== +id) {
      throw new ForbiddenException('You can only view your own attendance records.');
    }
    return this.usersService.getAttendanceForStudent(+id);
  }

  @Get(':id/children')
  @Roles(Role.admin, Role.parent)
  getChildren(@Param('id') id: string, @Request() req: any) {
    if (req.user.role === Role.parent && req.user.userId !== +id) {
      throw new ForbiddenException('You can only view your own children.');
    }
    return this.usersService.getChildrenForParent(+id);
  }

  @Post(':id/regenerate-activation-token')
  @Roles(Role.admin)
  regenerateActivationToken(@Param('id') id: string) {
    return this.usersService.regenerateActivationToken(+id);
  }

  @Post(':id/reset-password')
  @Roles(Role.admin)
  resetPassword(@Param('id') id: string) {
    return this.usersService.resetPassword(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
