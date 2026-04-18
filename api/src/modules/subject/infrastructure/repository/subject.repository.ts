import { PrismaService } from '../../../../infrastructure/database/prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';

@Injectable()
export class SubjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(conditions: Prisma.SubjectFindManyArgs) {
    return this.prisma.subject.findMany(conditions);
  }

  async findOne(conditions: Prisma.SubjectFindFirstArgs) {
    return this.prisma.subject.findFirst(conditions);
  }

  async create(conditions: Prisma.SubjectCreateArgs) {
    return this.prisma.subject.create(conditions);
  }

  async update(conditions: Prisma.SubjectUpdateArgs) {
    return this.prisma.subject.update(conditions);
  }

  async delete(conditions: Prisma.SubjectDeleteArgs) {
    return this.prisma.subject.delete(conditions);
  }

  async count(conditions: Prisma.SubjectCountArgs) {
    return this.prisma.subject.count(conditions);
  }

  async getUsersBySubject(subjectId: string) {
    return await this.prisma.subjectAttendance.findMany({
      where: {
        subject_id: subjectId,
      },
      include: {
        user: true,
      },
    });
  }
}