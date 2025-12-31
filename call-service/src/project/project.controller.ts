import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ProjectService } from './project.service';

interface CreateProjectDto {
  name: string;
  telnyxMode: 'own' | 'rented';
  telnyxSipUsername?: string;
  telnyxSipPassword?: string;
  telnyxSipDomain?: string;
  webhookUrl?: string;
}

interface UpdateProjectDto {
  name?: string;
  telnyxMode?: 'own' | 'rented';
  telnyxSipUsername?: string;
  telnyxSipPassword?: string;
  telnyxSipDomain?: string;
  webhookUrl?: string;
}

@Controller('admin/projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  async create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectService.create(createProjectDto);
  }

  @Get()
  async findAll() {
    return this.projectService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.projectService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto) {
    return this.projectService.update(id, updateProjectDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.projectService.remove(id);
    return { success: true };
  }

  @Post(':id/regenerate-api-key')
  async regenerateApiKey(@Param('id') id: string) {
    return this.projectService.regenerateApiKey(id);
  }
}

