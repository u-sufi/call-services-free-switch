import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Cdr, Contact, Agent } from '../models';
import { Op, WhereOptions } from 'sequelize';

interface CreateCdrDto {
  projectId?: string | null;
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
  projectId?: string;
  status?: string;
  direction?: string;
  agentId?: string;
  contactId?: string;
  search?: string;
}

@Injectable()
export class CdrService {
  constructor(
    @InjectModel(Cdr)
    private readonly cdrModel: typeof Cdr
  ) {}

  async create(createCdrDto: CreateCdrDto): Promise<Cdr> {
    // Convert string dates to Date objects
    const cdrData: any = {
      ...createCdrDto,
      startTime: createCdrDto.startTime ? new Date(createCdrDto.startTime) : null,
      endTime: createCdrDto.endTime ? new Date(createCdrDto.endTime) : null,
    };

    const cdr = await this.cdrModel.create(cdrData);
    return cdr;
  }

  async findAll(
    params: GetCdrsQueryDto
  ): Promise<{ rows: Cdr[]; count: number }> {
    const {
      limit = 50,
      offset = 0,
      projectId,
      status,
      direction,
      agentId,
      contactId,
      search,
    } = params || {};

    const where: any = {};

    // Multi-tenancy: Filter by projectId
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;
    if (direction) where.direction = direction;
    if (agentId) where.agentId = agentId;
    if (contactId) where.contactId = contactId;

    if (search) {
      where[Op.or] = [{ from: search }, { to: search }];
    }

    const result = await this.cdrModel.findAndCountAll({
      where,
      limit,
      offset,
      order: [['startTime', 'DESC']],
      include: [Contact, Agent],
    });

    return {
      rows: result.rows,
      count: result.count,
    };
  }

  async find(attrs: WhereOptions<Cdr>): Promise<Cdr> {
    const cdr = await this.cdrModel.findOne({ where: attrs });

    if (!cdr) {
      throw new NotFoundException(
        `Cdr with attrs "${JSON.stringify(attrs)}" not found`
      );
    }

    return cdr;
  }

  async findOne(id: string): Promise<Cdr> {
    const cdr = await this.cdrModel.findByPk(id, {
      include: [Contact, Agent],
    });

    if (!cdr) {
      throw new NotFoundException(`CDR with id "${id}" not found`);
    }

    return cdr;
  }

  async update(
    id: string,
    updateCdrDto: UpdateCdrDto
  ): Promise<Cdr> {
    const cdr = await this.findOne(id);

    await cdr.update(updateCdrDto);

    return cdr;
  }

  async remove(id: string): Promise<void> {
    const cdr = await this.findOne(id);
    await cdr.destroy();
  }
}
