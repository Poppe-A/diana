import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { DailyLog } from './daily-log.entity';
import { UpsertDailyLogDto } from './dto/upsert-daily-log.dto';
import { CryptoService } from '../crypto/crypto.service';
import { isPeriodFlowLevel, PeriodFlowLevel } from './period-flow-level.enum';
import { UserMetricService } from '../user-metric/user-metric.service';
import { UserMetricValueView } from '../user-metric/user-metric.types';

export type DailyLogView = {
  id: number;
  date: string;
  sensation: number;
  comment: string | null;
  isPeriodDay: boolean;
  periodFlow: PeriodFlowLevel | null;
  anxietyLevel: number;
  sleepQuality: number;
  restingHeartRate: number | null;
  weightKg: number | null;
  metricValues: UserMetricValueView[];
};

/** Une entrée par jour calendaire ; `log` est null si non renseigné. */
export type DailyLogHistoryDay = {
  date: string;
  filled: boolean;
  log: DailyLogView | null;
};

function listDatesInclusive(from: string, to: string): string[] {
  const dates: string[] = [];
  let current = from;
  while (current <= to) {
    dates.push(current);
    const next = new Date(`${current}T12:00:00.000Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    current = next.toISOString().slice(0, 10);
  }
  return dates;
}

@Injectable()
export class DailyLogService {
  constructor(
    @InjectRepository(DailyLog)
    private readonly repo: Repository<DailyLog>,
    private readonly crypto: CryptoService,
    private readonly metrics: UserMetricService,
  ) {}

  private formatDate(value: string | Date): string {
    if (typeof value === 'string') {
      return value.slice(0, 10);
    }
    return value.toISOString().slice(0, 10);
  }

  private encryptSensation(value: number): string {
    return this.crypto.encryptText(String(value));
  }

  private decryptSensation(ciphertext: string): number {
    const plain = this.crypto.decryptText(ciphertext);
    if (plain === null) {
      throw new InternalServerErrorException('Daily log sensation unreadable');
    }
    const n = Number(plain);
    if (!Number.isFinite(n) || !Number.isInteger(n)) {
      throw new InternalServerErrorException('Daily log sensation unreadable');
    }
    return n;
  }

  private encryptPeriodDay(value: boolean): string {
    return this.crypto.encryptText(value ? '1' : '0');
  }

  private decryptPeriodDay(ciphertext: string): boolean {
    const plain = this.crypto.decryptText(ciphertext);
    if (plain === null) {
      throw new InternalServerErrorException('Daily log period flag unreadable');
    }
    return plain === '1';
  }

  private normalizePeriodFlow(value: number | null): PeriodFlowLevel | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (!isPeriodFlowLevel(value)) {
      throw new InternalServerErrorException('Daily log period flow invalid');
    }
    return value;
  }

  private normalizeWeightKg(value: string | number | null): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const n = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(n)) {
      throw new InternalServerErrorException('Daily log weight unreadable');
    }
    return Math.round(n * 10) / 10;
  }

  private toView(row: DailyLog, metricValues: UserMetricValueView[] = []): DailyLogView {
    const decryptedComment = row.comment ? this.crypto.decryptText(row.comment) : null;
    return {
      id: row.id,
      date: this.formatDate(row.date as unknown as string),
      sensation: this.decryptSensation(row.sensation),
      comment: decryptedComment,
      isPeriodDay: this.decryptPeriodDay(row.isPeriodDay),
      periodFlow: this.normalizePeriodFlow(row.periodFlow),
      anxietyLevel: row.anxietyLevel ?? 0,
      sleepQuality: row.sleepQuality ?? 0,
      restingHeartRate: row.restingHeartRate ?? null,
      weightKg: this.normalizeWeightKg(row.weightKg),
      metricValues,
    };
  }

  async findRange(userId: number, from: string, to: string): Promise<DailyLogHistoryDay[]> {
    if (from > to) {
      throw new BadRequestException('from must be before or equal to to');
    }
    const [rows, valuesByDate] = await Promise.all([
      this.repo.find({
        where: { userId, date: Between(from, to) },
        order: { date: 'ASC' },
      }),
      this.metrics.findValuesInRange(userId, from, to),
    ]);
    const logByDate = new Map(rows.map((row) => [this.formatDate(row.date as unknown as string), row]));

    return listDatesInclusive(from, to).map((date) => {
      const row = logByDate.get(date);
      if (!row) {
        return { date, filled: false, log: null };
      }
      return { date, filled: true, log: this.toView(row, valuesByDate.get(date) ?? []) };
    });
  }

  async findByDate(userId: number, date: string): Promise<DailyLogView | null> {
    const row = await this.repo.findOne({ where: { userId, date } });
    if (!row) return null;
    const metricValues = await this.metrics.findValuesForDate(userId, date);
    return this.toView(row, metricValues);
  }

  async findByDateValidated(userId: number, date: string): Promise<DailyLogView | null> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException('Invalid date');
    }
    return this.findByDate(userId, date);
  }

  async upsert(userId: number, date: string, dto: UpsertDailyLogDto): Promise<DailyLogView> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException('Invalid date');
    }
    const encryptedComment = dto.comment?.length ? this.crypto.encryptText(dto.comment) : null;
    const encSensation = this.encryptSensation(dto.sensation);
    const encPeriod = this.encryptPeriodDay(dto.isPeriodDay);
    const periodFlowValue =
      dto.isPeriodDay && dto.periodFlow !== undefined ? dto.periodFlow : null;
    const sleepQuality = dto.sleepQuality ?? 0;
    const existing = await this.repo.findOne({ where: { userId, date } });
    if (existing) {
      existing.sensation = encSensation;
      existing.comment = encryptedComment;
      existing.isPeriodDay = encPeriod;
      existing.periodFlow = periodFlowValue;
      existing.anxietyLevel = dto.anxietyLevel;
      existing.sleepQuality =
        dto.sleepQuality !== undefined ? dto.sleepQuality : (existing.sleepQuality ?? 0);
      if (dto.restingHeartRate !== undefined) {
        existing.restingHeartRate = dto.restingHeartRate;
      }
      if (dto.weightKg !== undefined) {
        existing.weightKg = dto.weightKg === null ? null : String(dto.weightKg);
      }
      const saved = await this.repo.save(existing);
      return this.toViewWithMetricValues(userId, date, saved, dto.metricValues);
    }
    const created = this.repo.create({
      userId,
      date,
      sensation: encSensation,
      comment: encryptedComment,
      isPeriodDay: encPeriod,
      periodFlow: periodFlowValue,
      anxietyLevel: dto.anxietyLevel,
      sleepQuality,
      restingHeartRate: dto.restingHeartRate ?? null,
      weightKg: dto.weightKg === undefined || dto.weightKg === null ? null : String(dto.weightKg),
    });
    const saved = await this.repo.save(created);
    return this.toViewWithMetricValues(userId, date, saved, dto.metricValues);
  }

  private async toViewWithMetricValues(
    userId: number,
    date: string,
    row: DailyLog,
    metricValues: UpsertDailyLogDto['metricValues'],
  ): Promise<DailyLogView> {
    const values =
      metricValues !== undefined
        ? await this.metrics.upsertValues(userId, date, metricValues)
        : await this.metrics.findValuesForDate(userId, date);
    return this.toView(row, values);
  }
}
