import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  AutoIncrement,
  BeforeCreate,
} from 'sequelize-typescript';
import { Cdr } from './cdr.model';

@Table({ tableName: 'agents', underscored: true, timestamps: true })
export class Agent extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  // admin id of type agent
  @Column({ type: DataType.STRING(64), allowNull: false, field: 'admin_id' })
  adminId!: string;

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
