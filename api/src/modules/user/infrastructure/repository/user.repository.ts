import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class UserRepository {
  constructor(private readonly db: PrismaService) {}

  findAll(conditions: Prisma.UserFindManyArgs) {
    return this.db.user.findMany(conditions);
  }

  count(conditions: Prisma.UserCountArgs) {
    return this.db.user.count(conditions);
  }

  findOne(conditions: Prisma.UserFindFirstArgs) {
    return this.db.user.findFirst(conditions);
  }

  create(data: Prisma.UserCreateArgs) {
    return this.db.user.create(data);
  }

  update(data: Prisma.UserUpdateArgs) {
    return this.db.user.update(data);
  }

  delete(conditions: Prisma.UserDeleteArgs) {
    return this.db.user.delete(conditions);
  }
}