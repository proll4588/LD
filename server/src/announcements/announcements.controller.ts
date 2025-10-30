import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @Post()
  @Roles('teacher', 'admin')
  create(@Body() createAnnouncementDto: CreateAnnouncementDto, @Request() req: any) {
    return this.announcementsService.create(createAnnouncementDto, req.user.userId);
  }

  @Get()
  @Roles('admin', 'teacher', 'student', 'parent')
  findAll() {
    return this.announcementsService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'teacher', 'student', 'parent')
  findOne(@Param('id') id: string) {
    return this.announcementsService.findOne(+id);
  }

  @Patch(':id')
  @Roles('teacher', 'admin')
  update(
    @Param('id') id: string,
    @Body() updateAnnouncementDto: UpdateAnnouncementDto,
  ) {
    return this.announcementsService.update(+id, updateAnnouncementDto);
  }

  @Delete(':id')
  @Roles('teacher', 'admin')
  remove(@Param('id') id: string) {
    return this.announcementsService.remove(+id);
  }
}
