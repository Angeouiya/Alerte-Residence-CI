import { describe, it, expect, vi, afterEach } from 'vitest';
import { BookingStatus } from '@alerte-residence/shared';

vi.mock('../../../database/entities', () => ({
  Payment: class Payment {},
  Subscription: class Subscription {},
  User: class User {},
  Organization: class Organization {},
  Booking: class Booking {},
  Notification: class Notification {},
  PropertyBoost: class PropertyBoost {},
  Property: class Property {},
  PropertyPhoto: class PropertyPhoto {},
}));

import { PropertiesService } from '../properties.service';
import { getPaymentHoldCutoff, getPaymentHoldMinutes } from '../../../common/services/booking-hold';

describe('Délai de paiement d\'une réservation', () => {
  afterEach(() => {
    delete process.env.BOOKING_PAYMENT_HOLD_MINUTES;
  });

  it('vaut 30 minutes par défaut et se règle par BOOKING_PAYMENT_HOLD_MINUTES', () => {
    const now = new Date('2027-01-01T12:00:00Z');
    expect(getPaymentHoldMinutes()).toBe(30);
    expect(getPaymentHoldCutoff(now).toISOString()).toBe('2027-01-01T11:30:00.000Z');

    process.env.BOOKING_PAYMENT_HOLD_MINUTES = '10';
    expect(getPaymentHoldCutoff(now).toISOString()).toBe('2027-01-01T11:50:00.000Z');
  });

  it('ignore une valeur invalide', () => {
    process.env.BOOKING_PAYMENT_HOLD_MINUTES = '-5';
    expect(getPaymentHoldMinutes()).toBe(30);
    process.env.BOOKING_PAYMENT_HOLD_MINUTES = 'abc';
    expect(getPaymentHoldMinutes()).toBe(30);
  });
});

describe('PropertiesService.hasOverlappingBooking', () => {
  it('ne compte une réservation impayée que pendant le délai de paiement', async () => {
    const qb: any = { where: vi.fn(() => qb), andWhere: vi.fn(() => qb), getOne: vi.fn().mockResolvedValue(null) };
    const service = new PropertiesService(
      { getRepository: () => ({ createQueryBuilder: () => qb }) } as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );

    const before = Date.now();
    expect(await service.hasOverlappingBooking('prop-1', '2027-06-01', '2027-06-05')).toBe(false);

    const [clause, params] = qb.andWhere.mock.calls[0];
    expect(clause).toBe('(b.status = :confirmed OR (b.status = :pending AND b.createdAt > :holdCutoff))');
    expect(params.confirmed).toBe(BookingStatus.CONFIRMED);
    expect(params.pending).toBe(BookingStatus.PENDING_PAYMENT);
    expect(before - params.holdCutoff.getTime()).toBeGreaterThanOrEqual(30 * 60 * 1000 - 5);
  });
});
