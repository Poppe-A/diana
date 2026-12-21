import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, QueryFailedError, Repository } from 'typeorm';
import { UserMetric } from './user-metric.entity';
import { UserMetricValue } from './user-metric-value.entity';
import { UpsertUserMetricValueDto } from './dto/upsert-user-metric-value.dto';
import {
  MAX_USER_METRICS,
  PublicUserMetric,
  UserMetricValueView,
} from './user-metric.types';

@Injectable()
export class UserMetricService {
  constructor(
    @InjectRepository(UserMetric)
    private readonly metrics: Repository<UserMetric>,
    @InjectRepository(UserMetricValue)
    private readonly values: Repository<UserMetricValue>,
  ) {}

  private formatDate(value: string | Date): string {
    if (typeof value === 'string') return value.slice(0, 10);
    return value.toISOString().slice(0, 10);
  }

  private toPublic(row: UserMetric): PublicUserMetric {
    return {
      id: row.id,
      name: row.name,
      enabled: row.enabled,
    };
  }

  private toValueView(row: UserMetricValue): UserMetricValueView {
    return {
      metricId: row.metricId,
      level: row.level,
    };
  }

  async list(userId: number): Promise<PublicUserMetric[]> {
    const rows = await this.metrics.find({
      where: { userId },
      order: { id: 'ASC' },
    });
    return rows.map((row) => this.toPublic(row));
  }

  async create(userId: number, name: string): Promise<PublicUserMetric> {
    const count = await this.metrics.count({ where: { userId } });
    if (count >= MAX_USER_METRICS) {
      throw new BadRequestException('Maximum number of custom metrics reached');
    }

    const existing = await this.metrics
      .createQueryBuilder('metric')
      .where('metric.userId = :userId', { userId })
      .andWhere('LOWER(metric.name) = LOWER(:name)', { name })
      .getOne();
    if (existing) {
      throw new ConflictException('A metric with this name already exists');
    }

    try {
      const saved = await this.metrics.save(
        this.metrics.create({
          userId,
          name,
          enabled: true,
        }),
      );
      return this.toPublic(saved);
    } catch (err) {
      if (err instanceof QueryFailedError && (err as { code?: string }).code === 'ER_DUP_ENTRY') {
        throw new ConflictException('A metric with this name already exists');
      }
      throw err;
    }
  }

  async updateEnabled(userId: number, id: number, enabled: boolean): Promise<PublicUserMetric> {
    const row = await this.metrics.findOne({ where: { id, userId } });
    if (!row) {
      throw new NotFoundException('Metric not found');
    }
    row.enabled = enabled;
    const saved = await this.metrics.save(row);
    return this.toPublic(saved);
  }

  async findValuesForDate(userId: number, date: string): Promise<UserMetricValueView[]> {
    const rows = await this.values.find({
      where: { userId, date },
      order: { metricId: 'ASC' },
    });
    return rows.map((row) => this.toValueView(row));
  }

  async findValuesInRange(
    userId: number,
    from: string,
    to: string,
  ): Promise<Map<string, UserMetricValueView[]>> {
    const rows = await this.values.find({
      where: { userId, date: Between(from, to) },
      order: { date: 'ASC', metricId: 'ASC' },
    });
    const byDate = new Map<string, UserMetricValueView[]>();
    for (const row of rows) {
      const date = this.formatDate(row.date as unknown as string);
      const list = byDate.get(date) ?? [];
      list.push(this.toValueView(row));
      byDate.set(date, list);
    }
    return byDate;
  }

  async upsertValues(
    userId: number,
    date: string,
    items: UpsertUserMetricValueDto[],
  ): Promise<UserMetricValueView[]> {
    if (items.length === 0) {
      return this.findValuesForDate(userId, date);
    }

    const metricIds = [...new Set(items.map((item) => item.metricId))];
    const owned = await this.metrics.find({
      where: { userId, id: In(metricIds) },
    });
    if (owned.length !== metricIds.length) {
      throw new BadRequestException('Unknown custom metric');
    }

    const existing = await this.values.find({
      where: { userId, date, metricId: In(metricIds) },
    });
    const existingByMetricId = new Map(existing.map((row) => [row.metricId, row]));

    const toSave = items.map((item) => {
      const row = existingByMetricId.get(item.metricId);
      if (row) {
        row.level = item.level;
        return row;
      }
      return this.values.create({
        userId,
        date,
        metricId: item.metricId,
        level: item.level,
      });
    });

    await this.values.save(toSave);
    return this.findValuesForDate(userId, date);
  }
}
