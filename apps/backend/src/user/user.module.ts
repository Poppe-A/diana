import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserProfile } from './user-profile.entity';
import { UserOptions } from './user-options.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserMetricModule } from '../user-metric/user-metric.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserProfile, UserOptions]), UserMetricModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
