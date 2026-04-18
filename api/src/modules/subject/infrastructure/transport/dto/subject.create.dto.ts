import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubjectCreateDto {
  @ApiProperty({
    description: 'The name of the subject ',
    type: 'string',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'The name of the subject ',
    type: 'string',
  })
  @IsString()
  description: string;
}