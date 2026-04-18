import { Module } from '@nestjs/common';
import { SubjectController, SubjectRepository } from './infrastructure';
import { SubjectService } from './application';

@Module({
  imports: [],
  providers: [SubjectService, SubjectRepository],
  controllers: [SubjectController],
  exports: [SubjectService, SubjectRepository],
})
export class SubjectModule {}
