import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CdrService } from './cdr.service';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ProjectId } from '../auth/project.decorator';

interface CreateCdrDto {
  from: string | null;
  to: string | null;
  direction: 'inbound' | 'outbound' | 'internal' | 'unknown';
  duration: number;
  startTime: string | null;
  endTime: string | null;
  recording: string | null;
  status: 'answered' | 'missed' | 'busy' | 'cancelled' | 'failed';
  contactId?: string | null;
  agentId?: string | null;
}

interface UpdateCdrDto {
  transcript?: string;
  sentiment?: string;
  redFlags?: string[];
}

interface GetCdrsQueryDto {
  limit?: number;
  offset?: number;
  status?: string;
  direction?: string;
  agentId?: string;
  contactId?: string;
  search?: string;
}

@Controller('cdrs')
@UseGuards(ApiKeyGuard)
export class CdrController {
  constructor(private readonly cdrService: CdrService) {}

  @Post()
  async create(@Body() createCdrDto: CreateCdrDto) {
    return this.cdrService.create(createCdrDto);
  }

  @Get()
  async findAll(
    @ProjectId() projectId: string,
    @Query() query: GetCdrsQueryDto
  ) {
    const { limit, offset, status, direction, agentId, contactId, search } = query;
    return this.cdrService.findAll({
      projectId,
      limit: limit ? parseInt(limit.toString(), 10) : undefined,
      offset: offset ? parseInt(offset.toString(), 10) : undefined,
      status,
      direction,
      agentId,
      contactId,
      search,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.cdrService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateCdrDto: UpdateCdrDto) {
    return this.cdrService.update(id, updateCdrDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.cdrService.remove(id);
    return { success: true };
  }
}
