import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Project } from '../models';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';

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

@Injectable()
export class ProjectService {
  constructor(
    @InjectModel(Project)
    private readonly projectModel: typeof Project
  ) {}

  private generateApiKey(): string {
    // Generate a secure API key: pk_live_<random_32_chars>
    const randomBytes = crypto.randomBytes(24);
    return `pk_live_${randomBytes.toString('base64url')}`;
  }

  async create(createProjectDto: CreateProjectDto): Promise<Project> {
    const apiKey = this.generateApiKey();

    const project = await this.projectModel.create({
      ...createProjectDto,
      apiKey,
      telnyxSipDomain: createProjectDto.telnyxSipDomain || 'sip.telnyx.com',
    });

    return project;
  }

  async findAll(): Promise<Project[]> {
    return this.projectModel.findAll({
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.projectModel.findByPk(id);

    if (!project) {
      throw new NotFoundException(`Project with id "${id}" not found`);
    }

    return project;
  }

  async findByApiKey(apiKey: string): Promise<Project | null> {
    return this.projectModel.findOne({
      where: { apiKey },
    });
  }

  async update(id: string, updateProjectDto: UpdateProjectDto): Promise<Project> {
    const project = await this.findOne(id);
    await project.update(updateProjectDto);
    return project;
  }

  async remove(id: string): Promise<void> {
    const project = await this.findOne(id);
    await project.destroy();
  }

  async regenerateApiKey(id: string): Promise<Project> {
    const project = await this.findOne(id);
    const newApiKey = this.generateApiKey();
    await project.update({ apiKey: newApiKey });
    return project;
  }
}

