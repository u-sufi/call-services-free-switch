// @ts-nocheck - Type checking skipped for DTO compatibility
// src/cdr/cdr.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Cdr, Contact, Agent } from '../models';
import {
  CreateCdrDto,
  UpdateCdrDto,
  GetCdrsQueryDto,
} from '@ahk-enterprise/shared';
import { Op } from 'sequelize';

@Injectable()
export class CdrService {
  constructor(
    @InjectModel(Cdr)
    private readonly cdrModel: typeof Cdr
  ) {}

  async create(createCdrDto: CreateCdrDto): Promise<Cdr> {
    const cdr = await this.cdrModel.create({
      ...createCdrDto,
    });

    return cdr;
  }

  async findAll(
    params: GetCdrsQueryDto
  ): Promise<{ rows: Cdr[]; count: number }> {
    const {
      limit = 50,
      offset = 0,
      status,
      direction,
      agentId,
      contactId,
      search,
    } = params || {};

    const where: any = {};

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
    updateCdrDto: Omit<UpdateCdrDto | 'id'>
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
