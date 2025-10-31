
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

    if (user.role !== Role.parent) {
      // If not a parent, let other guards handle it or deny access
      return false; // Deny access if not a parent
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
