import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AgentService } from './agent.service';
import {
  CreateCallAgentDto,
  UpdateCallAgentDto,
  GetCallAgentsQueryDto,
} from '@ahk-enterprise/shared';

@Controller()
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  // CREATE
  // pattern: 'agent.create'
  // payload: CreateAgentDto
  @MessagePattern('agent.create')
  async create(@Payload() createAgentDto: CreateCallAgentDto) {
    return this.agentService.create(createAgentDto);
  }

  // FIND ALL
  // pattern: 'agent.findAll'
  // payload: { limit?, offset?, name, phone, search? }
  @MessagePattern('agent.findAll')
  async findAll(@Payload() payload: GetCallAgentsQueryDto) {
    const { limit, offset, adminId, fsId, search } = payload || {};

    return this.agentService.findAllPaginated({
      limit,
      offset,
      adminId,
      fsId,
      search,
    });
  }

  // ME
  // pattern: 'agent.me'
  // payload: { adminId }
  @MessagePattern('agent.me')
  async me(@Payload() payload: { adminId: string }) {
    return this.agentService.find({ adminId: payload.adminId });
  }

  // Get FreeSwitch Credentials
  // pattern: 'agent.me'
  // payload: { adminId }
  @MessagePattern('agent.getFSCredentials')
  async getFSCredentials(@Payload() payload: { adminId: string }) {
    return this.agentService.getFSCredentials(payload.adminId);
  }

  // FIND ONE
  // pattern: 'agent.findOne'
  // payload: { id }
  @MessagePattern('agent.findOne')
  async findOne(@Payload() payload: { id: string }) {
    return this.agentService.findOne(payload.id);
  }

  // UPDATE
  // pattern: 'agent.update'
  // payload: { id, data: UpdateAgentDto }
  @MessagePattern('agent.update')
  async update(@Payload() payload: UpdateCallAgentDto) {
    return this.agentService.update(payload.id, payload);
  }

  // DELETE
  // pattern: 'agent.remove'
  // payload: { id }
  @MessagePattern('agent.remove')
  async remove(@Payload() payload: { id: string }) {
    await this.agentService.remove(payload.id);
    return { success: true };
  }
}
