import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ContactService } from './contact.service';
import {
  CreateContactDto,
  UpdateContactDto,
  GetContactsQueryDto,
} from '@ahk-enterprise/shared';

@Controller()
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  // CREATE
  // pattern: 'contact.create'
  // payload: CreateContactDto
  @MessagePattern('contact.create')
  async create(@Payload() createContactDto: CreateContactDto) {
    return this.contactService.create(createContactDto);
  }

  // FIND ALL
  // pattern: 'contact.findAll'
  // payload: { limit?, offset?, name, phone, search?, agentId? }
  @MessagePattern('contact.findAll')
  async findAll(
    @Payload() payload: GetContactsQueryDto & { agentId?: string }
  ) {
    const { limit, offset, name, phone, search, agentId } = payload || {};

    return this.contactService.findAll({
      limit,
      offset,
      name,
      phone,
      search,
      agentId,
    });
  }

  // FIND ONE
  // pattern: 'contact.findOne'
  // payload: { id }
  @MessagePattern('contact.findOne')
  async findOne(@Payload() payload: { id: string }) {
    return this.contactService.findOne(payload.id);
  }

  // UPDATE
  // pattern: 'contact.update'
  // payload: { id, data: UpdateContactDto }
  @MessagePattern('contact.update')
  async update(@Payload() payload: UpdateContactDto) {
    return this.contactService.update(payload.id, payload);
  }

  // DELETE
  // pattern: 'contact.remove'
  // payload: { id }
  @MessagePattern('contact.remove')
  async remove(@Payload() payload: { id: string }) {
    await this.contactService.remove(payload.id);
    return { success: true };
  }
}
