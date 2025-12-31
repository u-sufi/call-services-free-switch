import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
} from 'sequelize-typescript';
import { Agent } from './agent.model';
import { Cdr } from './cdr.model';
import { Contact } from './contact.model';

export type TelnyxMode = 'own' | 'rented';

export interface ProjectAttributes {
  id: string;
  name: string;
  apiKey: string;
  telnyxMode: TelnyxMode;
  telnyxSipUsername: string | null;
  telnyxSipPassword: string | null;
  telnyxSipDomain: string | null;
  webhookUrl: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProjectCreationAttributes extends Omit<ProjectAttributes, 'id'> {}

@Table({
  tableName: 'projects',
  timestamps: true,
  underscored: true,
})
export class Project extends Model<ProjectAttributes, ProjectCreationAttributes> {
  @Column({
    field: 'id',
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    field: 'name',
    type: DataType.STRING,
    allowNull: false,
  })
  name!: string;

  @Column({
    field: 'api_key',
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  apiKey!: string;

  @Column({
    field: 'telnyx_mode',
    type: DataType.ENUM('own', 'rented'),
    allowNull: false,
    defaultValue: 'own',
  })
  telnyxMode!: TelnyxMode;

  @Column({
    field: 'telnyx_sip_username',
    type: DataType.STRING,
    allowNull: true,
  })
  telnyxSipUsername!: string | null;

  @Column({
    field: 'telnyx_sip_password',
    type: DataType.STRING,
    allowNull: true,
  })
  telnyxSipPassword!: string | null;

  @Column({
    field: 'telnyx_sip_domain',
    type: DataType.STRING,
    allowNull: true,
    defaultValue: 'sip.telnyx.com',
  })
  telnyxSipDomain!: string | null;

  @Column({
    field: 'webhook_url',
    type: DataType.STRING,
    allowNull: true,
  })
  webhookUrl!: string | null;

  @HasMany(() => Agent)
  agents!: Agent[];

  @HasMany(() => Cdr)
  cdrs!: Cdr[];

  @HasMany(() => Contact)
  contacts!: Contact[];
}

