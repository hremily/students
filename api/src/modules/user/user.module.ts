import { Module } from '@nestjs/common';
import { UserRepository, UserController } from './infrastructure';
import { UserService } from './application';

@Module({
  imports: [],
  providers: [UserRepository, UserService],
  controllers: [UserController],
  exports: [UserRepository, UserService],
})
export class UserModule {}