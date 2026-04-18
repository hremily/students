import { IsEmail, IsNumber, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UserCreateDTO {
  @ApiProperty({ description: 'Student email', type: String })
  @IsEmail()
  @IsString()
  email: string;

  @ApiProperty({ description: 'Student name', type: String })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Student speciality', type: String })
  @IsString()
  speciality: string;

  @ApiProperty({ description: 'Student course_number', type: 'number' })
  @IsNumber()
  @Min(1)
  @Max(4)
  course_number: number;

  @ApiProperty({ description: 'Student role', type: String })
  @IsString()
  role: Role = Role.user;
}