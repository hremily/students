import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';

import { UserService } from '../../application';
import { UserCreateDTO, UserUpdateDTO } from '../index';
import { PaginationDto } from '../../../../shared/validation';
import {
  AssignSubjectDto,
  AssignGradeDto,
  AssignAbsenceDto,
} from './dto/assign.dto';

@ApiTags('Users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users with pagination and search' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiResponse({ status: 200, description: 'List of users returned' })
  async getUsers(@Query() pagination: PaginationDto) {
    return this.userService.findAllUsers(pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User returned' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUser(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new user' })
  @ApiBody({ type: UserCreateDTO })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  async createUser(@Body() body: UserCreateDTO) {
    return this.userService.createUser(body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ type: UserUpdateDTO })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  async updateUser(@Param('id') id: string, @Body() body: UserUpdateDTO) {
    return this.userService.updatedUser(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  async deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(id);
  }

  @Post(':id/subject')
  @ApiOperation({ summary: 'Assign subject attendance to user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ type: AssignSubjectDto })
  async assignSubject(@Param('id') id: string, @Body() body: AssignSubjectDto) {
    return this.userService.assignSubject(id, body.subjectId);
  }

  @Post(':id/grade')
  @ApiOperation({ summary: 'Assign grade to user for subject' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ type: AssignGradeDto })
  async assignGrade(@Param('id') id: string, @Body() body: AssignGradeDto) {
    return this.userService.assignGrade(id, body.grade, body.subjectId);
  }

  @Post(':id/absence')
  @ApiOperation({ summary: 'Assign absence for user' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiBody({ type: AssignAbsenceDto })
  async assignAbsence(@Param('id') id: string, @Body() body: AssignAbsenceDto) {
    return this.userService.assignAbsence(id, body.subjectId, body.reason);
  }
}
