import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AgentService } from './agent.service';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ProjectId } from '../auth/project.decorator';

interface CreateCallAgentDto {
  adminId?: string;
  externalUserId?: string;
  fsId?: number;
  fsPassword?: string;
}

interface UpdateCallAgentDto {
  id: string;
  adminId?: string;
  fsPassword?: string;
}

interface GetCallAgentsQueryDto {
  limit?: number;
  offset?: number;
  adminId?: string;
  fsId?: number;
  search?: string;
}

@Controller('agents')
@UseGuards(ApiKeyGuard)
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post()
  async create(
    @ProjectId() projectId: string,
    @Body() createAgentDto: CreateCallAgentDto
  ) {
    return this.agentService.create({ ...createAgentDto, projectId });
  }

  @Get()
  async findAll(
    @ProjectId() projectId: string,
    @Query() query: GetCallAgentsQueryDto
  ) {
    const { limit, offset, adminId, fsId, search } = query;
    return this.agentService.findAllPaginated({
      projectId,
      limit: limit ? parseInt(limit.toString(), 10) : undefined,
      offset: offset ? parseInt(offset.toString(), 10) : undefined,
      adminId,
      fsId: fsId ? parseInt(fsId.toString(), 10) : undefined,
      search,
    });
  }

  @Post('credentials')
  async getFSCredentials(
    @ProjectId() projectId: string,
    @Body() payload: { adminId?: string; externalUserId?: string }
  ) {
    // For multi-tenant: use externalUserId if provided, otherwise fall back to adminId
    const userId = payload.externalUserId || payload.adminId;
    if (!userId) {
      throw new Error('Either externalUserId or adminId must be provided');
    }
    return this.agentService.getFSCredentials(userId);
  }

  @Get(':id')
  async findOne(
    @ProjectId() projectId: string,
    @Param('id') id: string
  ) {
    // TODO: Verify agent belongs to project
    return this.agentService.findOne(id);
  }

  @Put(':id')
  async update(
    @ProjectId() projectId: string,
    @Param('id') id: string,
    @Body() updateAgentDto: UpdateCallAgentDto
  ) {
    // TODO: Verify agent belongs to project
    return this.agentService.update(id, updateAgentDto);
  }

  @Delete(':id')
  async remove(
    @ProjectId() projectId: string,
    @Param('id') id: string
  ) {
    // TODO: Verify agent belongs to project
    await this.agentService.remove(id);
    return { success: true };
  }
}
