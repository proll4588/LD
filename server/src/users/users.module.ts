import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { ActivationController } from './activation.controller';

import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController, ActivationController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
