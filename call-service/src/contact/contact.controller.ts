import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ContactService } from './contact.service';

interface CreateContactDto {
  phone: string;
  name?: string | null;
  agentId?: string;
}

interface UpdateContactDto {
  phone?: string;
  name?: string | null;
}

interface GetContactsQueryDto {
  limit?: number;
  offset?: number;
  phone?: string;
  name?: string;
  agentId?: string;
  search?: string;
}

@Controller('contacts')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  async create(@Body() createContactDto: CreateContactDto) {
    return this.contactService.create(createContactDto);
  }

  @Get()
  async findAll(@Query() query: GetContactsQueryDto) {
    const { limit, offset, phone, name, agentId, search } = query;
    return this.contactService.findAll({
      limit: limit ? parseInt(limit.toString(), 10) : undefined,
      offset: offset ? parseInt(offset.toString(), 10) : undefined,
      phone,
      name,
      agentId,
      search,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.contactService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateContactDto: UpdateContactDto) {
    return this.contactService.update(id, updateContactDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.contactService.remove(id);
    return { success: true };
  }
}
