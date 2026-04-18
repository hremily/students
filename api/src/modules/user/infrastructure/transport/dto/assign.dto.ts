import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Max, Min } from 'class-validator';

export class AssignSubjectDto {
  @ApiProperty({
    example: 'clx123abc',
    description: 'Subject ID',
  })
  @IsString()
  subjectId: string;
}

export class AssignGradeDto {
  @ApiProperty({
    example: 'clx123abc',
    description: 'Subject ID',
  })
  @IsString()
  subjectId: string;

  @ApiProperty({
    example: 95,
    description: 'Grade value',
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  grade: number;
}

export class AssignAbsenceDto {
  @ApiProperty({
    example: 'clx123abc',
    description: 'Subject ID',
  })
  @IsString()
  subjectId: string;

  @ApiProperty({
    example: 'Sick leave',
    description: 'Reason of absence',
  })
  @IsString()
  reason: string;
}