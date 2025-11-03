import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import {
  generateActivationCode,
  getActivationTokenExpiryDate,
  isActivationTokenExpired,
} from '../utils/activation-code.utils';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { password, ...userData } = createUserDto;

    // Если пароль предоставлен (например, для админов), используем его
    // Иначе создаем пользователя с инвайт-кодом для активации
    if (password) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      return this.prisma.user.create({
        data: {
          ...userData,
          password_hash: hashedPassword,
          is_activated: true,
        },
      });
    } else {
      // Генерируем уникальный инвайт-код
      let activationToken: string = '';
      let isUnique = false;

      // Попытка генерации уникального кода (максимум 10 попыток)
      for (let i = 0; i < 10; i++) {
        activationToken = generateActivationCode();
        const existing = await this.prisma.user.findUnique({
          where: { activation_token: activationToken },
        });
        if (!existing) {
          isUnique = true;
          break;
        }
      }

      if (!isUnique) {
        throw new ConflictException(
          'Не удалось сгенерировать уникальный код активации',
        );
      }

      return this.prisma.user.create({
        data: {
          ...userData,
          activation_token: activationToken,
          activation_token_expires_at: getActivationTokenExpiryDate(30),
          is_activated: false,
        },
      });
    }
  }

  findAll(role?: string, search?: string) {
    const where: any = {};

    // Фильтр по роли
    if (role) {
      where.role = role;
    }

    // Фильтр по поисковому запросу
    if (search && search.trim()) {
      const searchTerm = search.trim();
      where.OR = [
        { login: { contains: searchTerm, mode: 'insensitive' } },
        { first_name: { contains: searchTerm, mode: 'insensitive' } },
        { last_name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return this.prisma.user.findMany({
      where,
      orderBy: [
        { last_name: 'asc' },
        { first_name: 'asc' },
      ],
    });
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({ 
      where: { id },
      include: {
        student_enrollments: {
          include: {
            class: true,
          },
        },
      },
    });
  }

  findOneByLogin(login: string) {
    return this.prisma.user.findUnique({ where: { login } });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const { password, ...userData } = updateUserDto;

    // Если есть пароль, хешируем его
    if (password) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      return this.prisma.user.update({
        where: { id },
        data: {
          ...userData,
          password_hash: hashedPassword,
        },
      });
    }

    // Иначе обновляем без пароля
    return this.prisma.user.update({
      where: { id },
      data: userData,
    });
  }

  remove(id: number) {
    return this.prisma.user.delete({ where: { id } });
  }

  getHomeworkForStudent(
    studentId: number,
    startDate?: string,
    endDate?: string,
  ) {
    // Формируем условие фильтрации по датам
    const dateFilter: any = {};

    if (startDate && endDate) {
      // Фильтруем по дате урока или дате следующего урока
      // Показываем задания, которые нужно сдать в указанный период
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      // Добавляем день к концу периода для включения последнего дня
      end.setDate(end.getDate() + 1);

      dateFilter.OR = [
        // Задания со следующим уроком в этом периоде
        {
          next_lesson_schedule: {
            lesson_date: {
              gte: start,
              lt: end,
            },
          },
        },
        // Задания без следующего урока, но текущий урок в периоде (минус 1 день)
        {
          next_lesson_schedule_id: null,
          schedule: {
            lesson_date: {
              gte: new Date(start.getTime() - 24 * 60 * 60 * 1000), // минус 1 день
              lt: new Date(end.getTime() - 24 * 60 * 60 * 1000),
            },
          },
        },
      ];
    }

    return this.prisma.homework.findMany({
      where: {
        ...dateFilter,
        schedule: {
          assignment: {
            class: {
              student_enrollments: {
                some: {
                  student_id: studentId,
                },
              },
            },
          },
        },
      },
      include: {
        schedule: {
          include: {
            assignment: {
              include: {
                subject: true,
              },
            },
          },
        },
        next_lesson_schedule: {
          include: {
            assignment: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  getGradesForStudent(studentId: number) {
    return this.prisma.grade.findMany({
      where: {
        student_id: studentId,
      },
      include: {
        subject: true,
        teacher: true,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  getScheduleForStudent(studentId: number) {
    return this.prisma.schedule.findMany({
      where: {
        assignment: {
          class: {
            student_enrollments: {
              some: {
                student_id: studentId,
              },
            },
          },
        },
      },
      include: {
        assignment: {
          include: {
            teacher: true,
            class: true,
            subject: true,
          },
        },
      },
      orderBy: {
        lesson_date: 'asc',
      },
    });
  }

  getAttendanceForStudent(studentId: number) {
    return this.prisma.attendance.findMany({
      where: {
        student_id: studentId,
      },
      include: {
        schedule: {
          include: {
            assignment: {
              include: {
                subject: true,
                class: true,
                teacher: true,
              },
            },
          },
        },
      },
      orderBy: {
        schedule: { lesson_date: 'desc' },
      },
    });
  }

  async getChildrenForParent(parentId: number) {
    const parent = await this.prisma.user.findUnique({
      where: { id: parentId, role: 'parent' },
      include: {
        children: {
          include: {
            student_enrollments: {
              include: {
                class: true,
              },
            },
          },
        },
      },
    });

    if (!parent) {
      throw new NotFoundException(`Parent with ID ${parentId} not found.`);
    }

    return parent.children;
  }

  /**
   * Проверяет инвайт-код и возвращает пользователя
   */
  async validateActivationToken(activationToken: string) {
    const user = await this.prisma.user.findUnique({
      where: { activation_token: activationToken },
    });

    if (!user) {
      throw new NotFoundException('Неверный код активации');
    }

    if (user.is_activated) {
      throw new BadRequestException('Аккаунт уже активирован');
    }

    if (
      user.activation_token_expires_at &&
      isActivationTokenExpired(user.activation_token_expires_at)
    ) {
      throw new BadRequestException('Срок действия кода активации истек');
    }

    return user;
  }

  /**
   * Активирует аккаунт пользователя с установкой логина и пароля
   */
  async activateUser(
    activationToken: string,
    login: string,
    password: string,
  ) {
    // Проверяем токен
    const user = await this.validateActivationToken(activationToken);

    // Проверяем, не занят ли логин
    const existingUser = await this.prisma.user.findUnique({
      where: { login },
    });

    if (existingUser) {
      throw new ConflictException('Логин уже занят');
    }

    // Хэшируем пароль
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Обновляем пользователя
    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        login,
        password_hash: hashedPassword,
        is_activated: true,
        activation_token: null,
        activation_token_expires_at: null,
      },
    });
  }

  /**
   * Генерирует новый инвайт-код для пользователя
   */
  async regenerateActivationToken(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (user.is_activated) {
      throw new BadRequestException('Аккаунт уже активирован');
    }

    // Генерируем новый уникальный код
    let activationToken: string = '';
    let isUnique = false;

    for (let i = 0; i < 10; i++) {
      activationToken = generateActivationCode();
      const existing = await this.prisma.user.findUnique({
        where: { activation_token: activationToken },
      });
      if (!existing) {
        isUnique = true;
        break;
      }
    }

    if (!isUnique) {
      throw new ConflictException(
        'Не удалось сгенерировать уникальный код активации',
      );
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        activation_token: activationToken,
        activation_token_expires_at: getActivationTokenExpiryDate(30),
      },
    });
  }

  /**
   * Сбрасывает пароль пользователя через генерацию нового инвайт-кода
   * Деактивирует пользователя и генерирует новый код активации
   */
  async resetPassword(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    // Генерируем новый уникальный код
    let activationToken: string = '';
    let isUnique = false;

    for (let i = 0; i < 10; i++) {
      activationToken = generateActivationCode();
      const existing = await this.prisma.user.findUnique({
        where: { activation_token: activationToken },
      });
      if (!existing) {
        isUnique = true;
        break;
      }
    }

    if (!isUnique) {
      throw new ConflictException(
        'Не удалось сгенерировать уникальный код активации',
      );
    }

    // Деактивируем пользователя, удаляем старые учётные данные и генерируем код
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        is_activated: false,
        login: null,
        password_hash: null,
        activation_token: activationToken,
        activation_token_expires_at: getActivationTokenExpiryDate(30),
      },
    });
  }
}
