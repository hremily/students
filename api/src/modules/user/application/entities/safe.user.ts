import { IsDate, IsString } from 'class-validator';

export class SafeUser {
  @IsString()
  email: string;

  @IsString()
  name: string;

  @IsString()
  speciality: string;

  @IsString()
  course_number: number;

  @IsDate()
  created_at: Date;

  @IsDate()
  updated_at: Date;
}
