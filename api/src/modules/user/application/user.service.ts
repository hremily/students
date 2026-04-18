import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { User } from '@prisma/client';
import { UserRepository } from '../infrastructure';
import { UserCreateDTO, UserUpdateDTO } from '../infrastructure';
import { PaginationDto } from '../../../shared/validation';
import { buildPagination } from '../../../shared/helpers';
import { Prisma } from '@prisma/client';

@Injectable()
export class UserService {
  private logger = new Logger('UserService');
  constructor(private readonly repo: UserRepository) {}

  async findAllUsers(pagination: PaginationDto) {
    try {
      this.logger.log('findAllUsers');

      const where: Prisma.UserWhereInput = {};

      if (pagination.search) {
        const searchCondition = {
          contains: pagination.search,
          mode: 'insensitive' as const,
        };

        where.OR = [{ name: searchCondition }, { email: searchCondition }];
      }

      const { page, limit, offset } = buildPagination(
        pagination.page,
        pagination.limit,
      );

      const [users, total] = await Promise.all([
        this.repo.findAll({
          where,
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            speciality: true,
            course_number: true,
          },
          orderBy: {
            name: 'asc',
          },
          take: limit,
          skip: offset,
        }),
        this.repo.count({
          where,
        }),
      ]);

      return {
        data: users,
        total: total,
        limit: limit,
        page: page,
        nextPage: total > page + limit ? page + limit : null,
      };
    } catch (e) {
      this.logger.error('Error during getting users', 400, e);
      throw e;
    }
  }

  async getUserById(id: string): Promise<User | null> {
    try {
      this.logger.log('Getting user by id', id);

      const u = await this.repo.findOne({
        where: { id },
        include: {
          grades: true,
          absences: true,
          attendances: true,
        },
      });

      if(!u){
        throw new NotFoundException('User not found');
      }
      return u;
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async createUser(data: UserCreateDTO) {
    try {
      this.logger.log('Creating new user');
      const user = await this.repo.create({ data });
      return user;
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async updatedUser(id: string, data: UserUpdateDTO) {
    try {
      this.logger.log('Updated user', id);
      return await this.repo.update({ where: { id }, data });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async deleteUser(id: string) {
    try {
      this.logger.log('Deleted user', id);
      await this.repo.delete({
        where: { id },
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async assignSubject(userId: string, subjectId: string) {
    try {
      this.logger.log('Assigning subject', subjectId);
      await this.repo.update({
        where: { id: userId },
        data: {
          attendances: {
            create: {
              subject_id: subjectId,
            },
          },
        },
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async assignGrade(userId: string, grade: number, subjectId: string) {
    try {
      this.logger.log('Assigning grade', userId);

      await this.repo.update({
        where: { id: userId },
        data: {
          grades: {
            create: {
              subject_id: subjectId,
              grade,
            },
          },
        },
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async assignAbsence(userId: string, subjectId: string, reason: string) {
    try {
      this.logger.log('Assigning absence', userId);

      await this.repo.update({
        where: { id: userId },
        data: {
          absences: {
            create: {
              subject_id: subjectId,
              reason,
            },
          },
        },
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }
}