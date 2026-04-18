import { PartialType } from '@nestjs/swagger';
import { SubjectCreateDto } from './subject.create.dto';

export class SubjectUpdateDto extends PartialType(SubjectCreateDto) {}
