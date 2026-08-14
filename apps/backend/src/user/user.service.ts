import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UserProfile } from './user-profile.entity';
import { UserOptions } from './user-options.entity';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
import { UpdateUserOptionsDto } from './dto/update-user-options.dto';
import type { PublicUser } from './types';
import { UserMetricService } from '../user-metric/user-metric.service';
import { PublicUserMetric } from '../user-metric/user-metric.types';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(UserProfile)
    private readonly profileRepository: Repository<UserProfile>,
    @InjectRepository(UserOptions)
    private readonly optionsRepository: Repository<UserOptions>,
    private readonly metrics: UserMetricService,
  ) {}

  findByEmail(email: string, withPassword = false): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      select: {
        id: true,
        email: true,
        password: withPassword,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      select: {
        id: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async create(partial: Pick<User, 'email' | 'password'>): Promise<User> {
    const user = await this.userRepository.save(this.userRepository.create(partial));
    await this.ensureProfileAndOptions(user.id);
    return user;
  }

  async getPublicUser(userId: number): Promise<PublicUser | null> {
    const user = await this.findById(userId);
    if (!user) return null;
    return this.buildPublicUser(user);
  }

  async updateProfile(userId: number, dto: UpdateUserProfileDto): Promise<PublicUser> {
    const user = await this.requireUser(userId);
    const { profile, options } = await this.ensureProfileAndOptions(userId);

    if (dto.firstName !== undefined) {
      profile.firstName = this.normalizeOptionalString(dto.firstName);
    }
    if (dto.lastName !== undefined) {
      profile.lastName = this.normalizeOptionalString(dto.lastName);
    }
    if (dto.birthDate !== undefined) {
      profile.birthDate = dto.birthDate || null;
    }
    if (dto.sex !== undefined) {
      profile.sex = dto.sex;
      // Par défaut : règles actives uniquement pour les femmes.
      options.trackPeriod = dto.sex === 'female';
      await this.optionsRepository.save(options);
    }

    await this.profileRepository.save(profile);
    return this.buildPublicUser(user);
  }

  async updateOptions(userId: number, dto: UpdateUserOptionsDto): Promise<PublicUser> {
    const user = await this.requireUser(userId);
    const { options } = await this.ensureProfileAndOptions(userId);

    if (dto.trackPeriod !== undefined) {
      options.trackPeriod = dto.trackPeriod;
    }
    if (dto.trackAnxiety !== undefined) {
      options.trackAnxiety = dto.trackAnxiety;
    }
    if (dto.trackSleep !== undefined) {
      options.trackSleep = dto.trackSleep;
    }
    if (dto.trackRestingHeartRate !== undefined) {
      options.trackRestingHeartRate = dto.trackRestingHeartRate;
    }
    if (dto.trackWeight !== undefined) {
      options.trackWeight = dto.trackWeight;
    }

    await this.optionsRepository.save(options);
    return this.buildPublicUser(user);
  }

  async createMetric(userId: number, name: string): Promise<PublicUser> {
    await this.metrics.create(userId, name);
    const user = await this.requireUser(userId);
    return this.buildPublicUser(user);
  }

  async updateMetricEnabled(
    userId: number,
    metricId: number,
    enabled: boolean,
  ): Promise<PublicUser> {
    await this.metrics.updateEnabled(userId, metricId, enabled);
    const user = await this.requireUser(userId);
    return this.buildPublicUser(user);
  }

  toPublicUser(
    user: User,
    profile: UserProfile,
    options: UserOptions,
    metrics: PublicUserMetric[],
  ): PublicUser {
    return {
      id: user.id,
      email: user.email,
      profile: {
        firstName: profile.firstName,
        lastName: profile.lastName,
        birthDate: this.normalizeBirthDate(profile.birthDate),
        sex: profile.sex,
      },
      options: {
        trackPeriod: options.trackPeriod,
        trackAnxiety: options.trackAnxiety,
        trackSleep: options.trackSleep,
        trackRestingHeartRate: options.trackRestingHeartRate,
        trackWeight: options.trackWeight,
      },
      metrics,
    };
  }

  private async requireUser(userId: number): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  private async buildPublicUser(user: User): Promise<PublicUser> {
    const { profile, options } = await this.ensureProfileAndOptions(user.id);
    const metrics = await this.metrics.list(user.id);
    return this.toPublicUser(user, profile, options, metrics);
  }

  private async ensureProfileAndOptions(
    userId: number,
  ): Promise<{ profile: UserProfile; options: UserOptions }> {
    let profile = await this.profileRepository.findOne({ where: { userId } });
    if (!profile) {
      profile = await this.profileRepository.save(
        this.profileRepository.create({
          userId,
          firstName: null,
          lastName: null,
          birthDate: null,
          sex: 'unspecified',
        }),
      );
    }

    let options = await this.optionsRepository.findOne({ where: { userId } });
    if (!options) {
      options = await this.optionsRepository.save(
        this.optionsRepository.create({
          userId,
          trackPeriod: profile.sex === 'female',
          trackAnxiety: true,
          trackSleep: true,
          trackRestingHeartRate: true,
          trackWeight: true,
        }),
      );
    }

    return { profile, options };
  }

  private normalizeOptionalString(value: string | null | undefined): string | null {
    if (value == null) return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private normalizeBirthDate(value: string | Date | null): string | null {
    if (!value) return null;
    if (typeof value === 'string') return value.slice(0, 10);
    return value.toISOString().slice(0, 10);
  }
}
