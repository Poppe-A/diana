import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../user/user.entity';
import { UserMetric } from './user-metric.entity';

@Entity('user_metric_values')
@Index('UQ_user_metric_values_metric_date', ['metricId', 'date'], { unique: true })
@Index('IDX_user_metric_values_user_date', ['userId', 'date'])
export class UserMetricValue {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  metricId: number;

  @ManyToOne(() => UserMetric, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'metricId' })
  metric: UserMetric;

  @Column({ type: 'date' })
  date: string;

  /** Niveau 0…10 */
  @Column({ type: 'tinyint', unsigned: true })
  level: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
