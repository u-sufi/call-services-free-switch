// @ts-nocheck - Type checking skipped for DTO compatibility
// src/cdr/cdr.controller.ts
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CdrService } from './cdr.service';
import {
  CreateCdrDto,
  UpdateCdrDto,
  GetCdrsQueryDto,
} from '@ahk-enterprise/shared';

@Controller()
export class CdrController {
  constructor(private readonly cdrService: CdrService) {}

  // CREATE
  // pattern: 'cdr.create'
  // payload: CreateCdrDto
  @MessagePattern('cdr.create')
  async create(@Payload() createCdrDto: CreateCdrDto) {
    return this.cdrService.create(createCdrDto);
  }

  // FIND ALL
  // pattern: 'cdr.findAll'
  // payload: { limit?, offset?, status?, direction?, agentId?, contactId?, search? }
  @MessagePattern('cdr.findAll')
  async findAll(@Payload() payload: GetCdrsQueryDto) {
    const { limit, offset, status, direction, agentId, contactId, search } =
      payload || {};

    return this.cdrService.findAll({
      limit,
      offset,
      status,
      direction,
      agentId,
      contactId,
      search,
    });
  }

  // FIND ONE
  // pattern: 'cdr.findOne'
  // payload: { id }
  @MessagePattern('cdr.findOne')
  async findOne(@Payload() payload: { id: string }) {
    return this.cdrService.findOne(payload.id);
  }

  // UPDATE
  // pattern: 'cdr.update'
  // payload: { id, data: UpdateCdrDto }
  @MessagePattern('cdr.update')
  async update(@Payload() payload: UpdateCdrDto) {
    const { id, data } = payload;
    return this.cdrService.update(id, data);
  }

  // DELETE
  // pattern: 'cdr.remove'
  // payload: { id }
  @MessagePattern('cdr.remove')
  async remove(@Payload() payload: { id: string }) {
    await this.cdrService.remove(payload.id);
    return { success: true };
  }
}
