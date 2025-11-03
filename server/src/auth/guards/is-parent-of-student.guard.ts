
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class IsParentOfStudentGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Authenticated user from JWT
    const studentId = parseInt(request.params.id, 10); // Student ID from URL parameter

    // Admin has full access - skip this guard
    if (user.role === Role.admin) {
      return true;
    }

    // Student access is checked in the controller method itself
    // (they can only view their own data)
    if (user.role === Role.student) {
      return true;
    }

    // Only check parent-student relationship for parents
    if (user.role !== Role.parent) {
      return false;
    }

    if (isNaN(studentId)) {
      throw new ForbiddenException('Invalid student ID provided.');
    }

    // Check if the authenticated parent is linked to the requested student
    const parent = await this.prisma.user.findUnique({
      where: { id: user.userId, role: Role.parent },
      include: {
        children: {
          where: { id: studentId },
        },
      },
    });

    if (!parent || parent.children.length === 0) {
      throw new ForbiddenException('You are not authorized to view this student\'s data.');
    }

    return true;
  }
}
