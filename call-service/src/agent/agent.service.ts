import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Agent } from '../models';
import { Op, WhereOptions } from 'sequelize';
import { generateA1, generatePassword } from '../shared/utils';

interface GetCallAgentsQueryDto {
  limit?: number;
  offset?: number;
  projectId?: string;
  adminId?: string;
  fsId?: number;
  search?: string;
}

interface CreateCallAgentDto {
  projectId?: string;
  adminId?: string;
  externalUserId?: string;
  fsId?: number;
  fsPassword?: string;
}

interface UpdateCallAgentDto {
  adminId?: string;
  externalUserId?: string;
  fsPassword?: string;
}

@Injectable()
export class AgentService {
  constructor(
    @InjectModel(Agent)
    private readonly agentModel: typeof Agent
  ) {}

  async create(
    createAgentDto: CreateCallAgentDto & {
      fsId?: number;
      fsPassword?: string;
      adminId?: string;
    }
  ): Promise<Agent> {
    const fsId = (createAgentDto as any).fsId || '';
    const fsPassword = (createAgentDto as any).fsPassword || '';

    const domain = process.env.INTERNAL_DOMAIN || 'freeswitch.ahksolution.com';
    const passwordHash = generateA1(fsId, domain, fsPassword);

    const agentData: any = {
      ...createAgentDto,
      fsPassword: passwordHash,
    };
    const agent = await this.agentModel.create(agentData);

    return agent;
  }

  async findAllPaginated(
    params: GetCallAgentsQueryDto
  ): Promise<{ rows: Agent[]; count: number }> {
    const { limit = 50, offset = 0, projectId, adminId, fsId, search } = params || {};

    const where: any = {};

    // Multi-tenancy: Filter by projectId
    if (projectId) where.projectId = projectId;
    if (adminId) where.adminId = adminId;
    if (fsId) where.fsId = fsId;

    if (search) {
      where[Op.or] = [
        { adminId: search },
        { externalUserId: search },
        { fsId: search }
      ];
    }

    const result = await this.agentModel.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      rows: result.rows,
      count: result.count,
    };
  }

  async findAll(): Promise<Agent[]> {
    const agents = await this.agentModel.findAll();
    return agents;
  }

  async getFSCredentials(adminId: string): Promise<Agent> {
    let agent = await this.agentModel.findOne({ where: { adminId } });

    const password = generatePassword(8);
    if (!agent) {
      // throw new NotFoundException(`Agent with adminId "${adminId}" not found`);
      agent = await this.create({ adminId, fsPassword: password });
    } else {
      await this.update(agent.id, { fsPassword: password });
    }
    agent.fsPassword = password;

    return agent;
  }

  async findOne(id: string): Promise<Agent> {
    const agent = await this.agentModel.findByPk(id);

    if (!agent) {
      throw new NotFoundException(`Agent with id "${id}" not found`);
    }

    return agent;
  }

  async find(attrs: WhereOptions<Agent>): Promise<Agent> {
    const agent = await this.agentModel.findOne({ where: attrs });

    if (!agent) {
      throw new NotFoundException(
        `Agent with attrs "${JSON.stringify(attrs)}" not found`
      );
    }

    return agent;
  }

  async update(
    id: string,
    updateAgentDto: UpdateCallAgentDto & { fsPassword?: string }
  ): Promise<Agent> {
    const agent = await this.findOne(id);

    const fsPassword = (updateAgentDto as any).fsPassword;
    if (fsPassword) {
      const domain = process.env.INTERNAL_DOMAIN || 'freeswitch.ahksolution.com';
      const passwordHash = generateA1(
        `${agent.fsId}`,
        domain,
        fsPassword
      );
      (updateAgentDto as any).fsPassword = passwordHash;
    }

    await agent.update(updateAgentDto);

    return agent;
  }

  async remove(id: string): Promise<void> {
    const agent = await this.findOne(id);
    await agent.destroy();
  }
}
