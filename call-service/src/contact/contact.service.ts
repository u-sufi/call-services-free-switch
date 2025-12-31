import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Contact } from '../models';
import { Op } from 'sequelize';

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

@Injectable()
export class ContactService {
  constructor(
    @InjectModel(Contact)
    private readonly contactModel: typeof Contact
  ) {}

  async create(
    createContactDto: CreateContactDto & { agentId?: string }
  ): Promise<Contact> {
    const contact = await this.contactModel.create({
      ...createContactDto,
    });

    return contact;
  }

  async findAll(
    params: GetContactsQueryDto & { agentId?: string }
  ): Promise<{ rows: Contact[]; count: number }> {
    const {
      limit = 50,
      offset = 0,
      name,
      phone,
      search,
      agentId,
    } = params || {};

    const where: any = {};

    // Filter by agentId if provided (required for user-specific contacts)
    if (agentId) {
      where.agentId = agentId;
    }

    if (name) where.name = name;
    if (phone) where.phone = phone;

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const result = await this.contactModel.findAndCountAll({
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

  async findOne(id: string): Promise<Contact> {
    const contact = await this.contactModel.findByPk(id);

    if (!contact) {
      throw new NotFoundException(`Contact with id "${id}" not found`);
    }

    return contact;
  }

  async update(
    id: string,
    updateContactDto: UpdateContactDto
  ): Promise<Contact> {
    const contact = await this.findOne(id);

    await contact.update(updateContactDto);

    return contact;
  }

  async remove(id: string): Promise<void> {
    const contact = await this.findOne(id);
    await contact.destroy();
  }
}
