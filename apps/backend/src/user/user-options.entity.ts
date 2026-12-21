import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_options')
export class UserOptions {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  userId: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'boolean', default: false })
  trackPeriod: boolean;

  @Column({ type: 'boolean', default: true })
  trackAnxiety: boolean;

  @Column({ type: 'boolean', default: true })
  trackSleep: boolean;

  @Column({ type: 'boolean', default: true })
  trackRestingHeartRate: boolean;

  @Column({ type: 'boolean', default: true })
  trackWeight: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
