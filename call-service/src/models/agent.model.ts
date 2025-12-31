import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  ForeignKey,
  BelongsTo,
  AutoIncrement,
  BeforeCreate,
} from 'sequelize-typescript';
import { Cdr } from './cdr.model';
import { Project } from './project.model';

@Table({ tableName: 'agents', underscored: true, timestamps: true })
export class Agent extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @ForeignKey(() => Project)
  @Column({ type: DataType.UUID, allowNull: true, field: 'project_id' })
  projectId!: string | null;

  @BelongsTo(() => Project)
  project!: Project | null;

  // admin id of type agent (legacy field)
  @Column({ type: DataType.STRING(64), allowNull: true, field: 'admin_id' })
  adminId!: string | null;

  // External user ID from the project's system
  @Column({ type: DataType.STRING(255), allowNull: true, field: 'external_user_id' })
  externalUserId!: string | null;

  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'fs_id',
    unique: true,
  })
  fsId!: number;

  @Column({
    type: DataType.STRING(128),
    allowNull: false,
    field: 'fs_password',
  })
  fsPassword!: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    defaultValue: 'offline',
  })
  status!: 'ready' | 'paused' | 'wrapup' | 'offline';

  @HasMany(() => Cdr)
  cdrs!: Cdr[];

  @BeforeCreate
  static async setFsId(instance: Agent) {
    if (!instance.fsId) {
      const maxRecord = (await Agent.max('fsId')) as number | null;
      instance.fsId = (maxRecord || 1000) + 1;
    }
  }
}
