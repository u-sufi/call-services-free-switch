import { Table, Column, Model, DataType, HasMany, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Cdr } from './cdr.model';
import { Agent } from './agent.model';
import { Project } from './project.model';

export interface ContactAttributes {
  id: string;
  projectId?: string | null;
  name?: string | null;
  phone: string;
  agentId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ContactCreationAttributes
  extends Partial<Omit<ContactAttributes, 'id'>> {}

@Table({
  tableName: 'contacts',
  timestamps: true,
  underscored: true, // created_at / updated_at
})
export class Contact extends Model<
  ContactAttributes,
  ContactCreationAttributes
> {
  @Column({
    field: 'id',
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @ForeignKey(() => Project)
  @Column({
    field: 'project_id',
    type: DataType.UUID,
    allowNull: true,
  })
  projectId!: string | null;

  @BelongsTo(() => Project)
  project!: Project | null;

  @Column({
    field: 'name',
    type: DataType.STRING,
    allowNull: true,
  })
  name!: string | null;

  @Column({
    field: 'phone',
    type: DataType.STRING,
    allowNull: false,
    unique: true, // one contact per phone
  })
  phone!: string;

  @ForeignKey(() => Agent)
  @Column({
    field: 'agent_id',
    type: DataType.UUID,
    allowNull: true,
    comment: 'FK to agents.id - contacts belong to specific agent',
  })
  agentId!: string | null;

  @BelongsTo(() => Agent)
  agent!: Agent | null;

  @HasMany(() => Cdr)
  cdrs!: Cdr[];
}
