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
import { SubjectService } from '../../application';
import { Prisma } from '@prisma/client';
import { SubjectUpdateDto } from './dto/subject.update.dto';
import { SubjectCreateDto } from './dto/subject.create.dto';

@ApiTags('Subjects')
@Controller('subjects')
export class SubjectController {
  constructor(private readonly subjectService: SubjectService) {}

  @Get()
  @ApiOperation({ summary: 'Get all subjects' })
  @ApiQuery({ name: 'skip', required: false })
  @ApiQuery({ name: 'take', required: false })
  @ApiResponse({ status: 200, description: 'Subjects list returned' })
  async getAllSubjects(@Query() query: { skip?: number; take?: number }) {
    return this.subjectService.findAllSubjects();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get subject by ID' })
  @ApiParam({ name: 'id', description: 'Subject ID' })
  @ApiResponse({ status: 200, description: 'Subject returned' })
  @ApiResponse({ status: 404, description: 'Subject not found' })
  async getSubject(@Param('id') id: string) {
    return this.subjectService.getSubjectById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new subject' })
  @ApiBody({ type: SubjectCreateDto })
  @ApiResponse({ status: 201, description: 'Subject created successfully' })
  async createSubject(@Body() body: SubjectCreateDto) {
    return this.subjectService.createSubject(body as Prisma.SubjectCreateInput);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update subject' })
  @ApiParam({ name: 'id', description: 'Subject ID' })
  @ApiBody({ type: SubjectUpdateDto })
  @ApiResponse({ status: 200, description: 'Subject updated successfully' })
  async updateSubject(@Param('id') id: string, @Body() body: SubjectUpdateDto) {
    return this.subjectService.updateSubject(
      id,
      body as Prisma.SubjectUpdateInput,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete subject' })
  @ApiParam({ name: 'id', description: 'Subject ID' })
  @ApiResponse({ status: 200, description: 'Subject deleted successfully' })
  async deleteSubject(@Param('id') id: string) {
    return this.subjectService.deleteSubject(id);
  }

  @Get(':id/users')
  @ApiOperation({ summary: 'Get all users enrolled in a subject' })
  @ApiParam({ name: 'id', description: 'Subject ID' })
  @ApiResponse({ status: 200, description: 'List of users returned' })
  async getUsersBySubject(@Param('id') id: string) {
    return this.subjectService.getUsersBySubject(id);
  }

  @Get('count/all')
  @ApiOperation({ summary: 'Count total subjects' })
  @ApiResponse({ status: 200, description: 'Number of subjects returned' })
  async countSubjects() {
    return this.subjectService.countSubjects({});
  }
}
