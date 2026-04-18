import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { SubjectRepository } from '../infrastructure/repository/subject.repository';

@Injectable()
export class SubjectService {
  private logger = new Logger('SubjectService');

  constructor(private readonly repo: SubjectRepository) {}

  async findAllSubjects(conditions: Prisma.SubjectFindManyArgs = {}) {
    try {
      this.logger.log('Getting all subjects');
      return await this.repo.findAll(conditions);
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async getSubjectById(id: string) {
    try {
      this.logger.log('Getting subject', id);

      return await this.repo.findOne({
        where: { id },
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async createSubject(data: Prisma.SubjectCreateInput) {
    try {
      this.logger.log('Creating subject');

      return await this.repo.create({
        data,
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async updateSubject(id: string, data: Prisma.SubjectUpdateInput) {
    try {
      this.logger.log('Updating subject', id);

      return await this.repo.update({
        where: { id },
        data,
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async deleteSubject(id: string) {
    try {
      this.logger.log('Deleting subject', id);

      return await this.repo.delete({
        where: { id },
      });
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async countSubjects(conditions: Prisma.SubjectCountArgs = {}) {
    try {
      this.logger.log('Counting subjects');

      return await this.repo.count(conditions);
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }

  async getUsersBySubject(subjectId: string) {
    try {
      this.logger.log('Getting users', subjectId);
      const attendances = await this.repo.getUsersBySubject(subjectId);
      return attendances.map((a) => a.user);
    } catch (e) {
      this.logger.error(e);
      throw e;
    }
  }
}
