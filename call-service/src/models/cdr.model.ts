import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Contact } from './contact.model';
import { Agent } from './agent.model';
import { Project } from './project.model';

export type CdrStatus = 'answered' | 'missed' | 'busy' | 'cancelled' | 'failed';
export type CallDirection = 'inbound' | 'outbound' | 'internal' | 'unknown';

export interface CdrAttributes {
  id: string;
  projectId: string | null;
  from: string | null;
  to: string | null;
  direction: CallDirection;
  status: CdrStatus;
  duration: number; // seconds (billsec)
  startTime: Date | null;
  endTime: Date | null;
  recording: string | null;
  transcript: string | null;
  sentimentAnalysis: string | null;
  redFlag: boolean | null;
  agentId: string | null; // FK to FsAgent.id (UUID)
  contactId: string | null; // FK to Contact.id (UUID)
  raw?: object | null; // raw JSON for debugging
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CdrCreationAttributes extends Omit<CdrAttributes, 'id'> {}

@Table({
  tableName: 'cdrs',
  timestamps: true,
  underscored: true,
})
export class Cdr extends Model<CdrAttributes, CdrCreationAttributes> {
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
    field: 'from',
    type: DataType.STRING,
    allowNull: true,
  })
  from!: string | null;

  @Column({
    field: 'to',
    type: DataType.STRING,
    allowNull: true,
  })
  to!: string | null;

  @Column({
    field: 'direction',
    type: DataType.ENUM('inbound', 'outbound', 'internal', 'unknown'),
    allowNull: false,
    defaultValue: 'unknown',
  })
  direction!: CallDirection;

  @Column({
    field: 'status',
    type: DataType.ENUM('answered', 'missed', 'busy', 'cancelled', 'failed'),
    allowNull: false,
  })
  status!: CdrStatus;

  @Column({
    field: 'duration',
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  duration!: number;

  @Column({
    field: 'start_time',
    type: DataType.DATE,
    allowNull: true,
  })
  startTime!: Date | null;

  @Column({
    field: 'end_time',
    type: DataType.DATE,
    allowNull: true,
  })
  endTime!: Date | null;

  @Column({
    field: 'recording',
    type: DataType.STRING,
    allowNull: true,
  })
  recording!: string | null;

  @Column({
    field: 'transcript',
    type: DataType.TEXT,
    allowNull: true,
  })
  transcript!: string | null;

  @Column({
    field: 'sentiment_analysis',
    type: DataType.TEXT,
    allowNull: true,
  })
  sentimentAnalysis!: string | null;

  @Column({
    field: 'red_flag',
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: false,
  })
  redFlag!: boolean | null;

  @ForeignKey(() => Agent)
  @Column({
    field: 'agent_id',
    type: DataType.UUID,
    allowNull: true,
    comment: 'FK to agents.id (FreeSWITCH agent/extension entity)',
  })
  agentId!: string | null;

  @BelongsTo(() => Agent)
  agent!: Agent | null;

  @ForeignKey(() => Contact)
  @Column({
    field: 'contact_id',
    type: DataType.UUID,
    allowNull: true,
  })
  contactId!: string | null;

  @BelongsTo(() => Contact)
  contact!: Contact | null;
}
