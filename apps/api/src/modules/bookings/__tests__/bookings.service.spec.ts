import { describe, it, expect, vi } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { BookingStatus, PropertyStatus, UserRole, PaymentMethod } from '@alerte-residence/shared';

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

import { BookingsService } from '../bookings.service';
import { PAYMENT_HOLD_EXPIRED_REASON } from '../../../common/services/booking-hold';

const HOST = { id: 'host-1', role: UserRole.OWNER, organizationId: null };
const PROPERTY = {
  id: 'prop-1',
  ownerId: HOST.id,
  organizationId: 'org-1',
  status: PropertyStatus.PUBLISHED,
  minStayNights: 1,
  maxGuests: 4,
  pricePerNightCfa: 25000,
  cleaningFeeCfa: 4000,
};

function futureDate(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 3600 * 1000).toISOString().slice(0, 10);
}

function buildService(options: { property?: any; booking?: any } = {}) {
  const save = vi.fn(async (entity: any) => ({ id: 'booking-1', createdAt: new Date(), updatedAt: new Date(), ...entity }));
  const execute = vi.fn().mockResolvedValue({ affected: 2 });
  const updateBuilder: any = { update: () => updateBuilder, set: vi.fn(() => updateBuilder), where: vi.fn(() => updateBuilder), andWhere: vi.fn(() => updateBuilder), execute };
  const repo = {
    findOne: vi.fn().mockResolvedValue(options.property ?? null),
    create: (entity: any) => entity,
    save,
    createQueryBuilder: () => updateBuilder,
  };
  const hasOverlappingBooking = vi.fn().mockResolvedValue(false);
  const createBookingCheckout = vi.fn().mockResolvedValue({ paymentUrl: 'http://pay', transactionReference: 'ARCI_BK_X' });
  const service = new BookingsService(
    { getRepository: () => repo } as any,
    { hasOverlappingBooking } as any,
    { assertPaymentsAvailable: vi.fn(), createBookingCheckout } as any,
    { log: vi.fn() } as any,
  );
  if (options.booking) {
    vi.spyOn(service, 'getVisibleBooking').mockResolvedValue(options.booking);
  }
  return { service, save, updateBuilder, createBookingCheckout };
}

function pendingBooking(guestUserId: string) {
  return {
    id: 'booking-1',
    guestUserId,
    propertyId: PROPERTY.id,
    property: PROPERTY,
    status: BookingStatus.PENDING_PAYMENT,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any;
}

describe('BookingsService.updateStatus — droits liés à la réservation, pas au rôle du compte', () => {
  it('refuse qu\'un compte propriétaire confirme sa propre réservation chez un autre hôte', async () => {
    const guestWithOwnerRole = { id: 'guest-1', role: UserRole.OWNER, organizationId: null };
    const { service, save } = buildService({ booking: pendingBooking(guestWithOwnerRole.id) });

    await expect(
      service.updateStatus('booking-1', { status: BookingStatus.CONFIRMED }, guestWithOwnerRole),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(save).not.toHaveBeenCalled();
  });

  it('refuse qu\'un membre d\'une autre agence, simple voyageur ici, passe la réservation en terminée', async () => {
    const guest = { id: 'guest-2', role: UserRole.AGENCY_STAFF, organizationId: 'other-org' };
    const booking = { ...pendingBooking(guest.id), status: BookingStatus.CONFIRMED };
    const { service } = buildService({ booking });

    await expect(
      service.updateStatus('booking-1', { status: BookingStatus.COMPLETED }, guest),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('laisse le voyageur annuler sa réservation, quel que soit le rôle de son compte', async () => {
    const guestWithOwnerRole = { id: 'guest-1', role: UserRole.OWNER, organizationId: null };
    const { service } = buildService({ booking: pendingBooking(guestWithOwnerRole.id) });

    const res = await service.updateStatus('booking-1', { status: BookingStatus.CANCELLED }, guestWithOwnerRole);
    expect(res.status).toBe(BookingStatus.CANCELLED);
  });

  it('laisse l\'hôte du bien confirmer puis l\'agence du bien terminer la réservation', async () => {
    const { service } = buildService({ booking: pendingBooking('guest-1') });
    const confirmed = await service.updateStatus('booking-1', { status: BookingStatus.CONFIRMED }, HOST);
    expect(confirmed.status).toBe(BookingStatus.CONFIRMED);

    const agencyMember = { id: 'staff-1', role: UserRole.AGENCY_STAFF, organizationId: 'org-1' };
    const completed = await service.updateStatus('booking-1', { status: BookingStatus.COMPLETED }, agencyMember);
    expect(completed.status).toBe(BookingStatus.COMPLETED);
  });
});

describe('BookingsService.create — réservations incohérentes', () => {
  const traveler = { id: 'guest-1', role: UserRole.TRAVELER, organizationId: null };
  const dto = (overrides: any = {}) => ({
    propertyId: PROPERTY.id,
    checkInDate: futureDate(10),
    checkOutDate: futureDate(12),
    guestsCount: 2,
    paymentMethod: PaymentMethod.WAVE,
    ...overrides,
  });

  it('accepte une réservation valide', async () => {
    const { service, createBookingCheckout } = buildService({ property: PROPERTY });
    const res = await service.create(dto(), traveler);
    expect(res.status).toBe(BookingStatus.PENDING_PAYMENT);
    expect(res.totalAmountCfa).toBe(2 * 25000 + 4000);
    expect(createBookingCheckout).toHaveBeenCalledOnce();
  });

  it.each([PropertyStatus.DRAFT, PropertyStatus.SUSPENDED])('refuse une annonce au statut %s', async (status) => {
    const { service, save } = buildService({ property: { ...PROPERTY, status } });
    await expect(service.create(dto(), traveler)).rejects.toBeInstanceOf(BadRequestException);
    expect(save).not.toHaveBeenCalled();
  });

  it('refuse une date d\'arrivée passée', async () => {
    const { service, save } = buildService({ property: PROPERTY });
    await expect(
      service.create(dto({ checkInDate: '2020-01-01', checkOutDate: '2020-01-03' }), traveler),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(save).not.toHaveBeenCalled();
  });

  it('accepte une arrivée le jour même', async () => {
    const { service } = buildService({ property: PROPERTY });
    const res = await service.create(dto({ checkInDate: futureDate(0), checkOutDate: futureDate(1) }), traveler);
    expect(res.status).toBe(BookingStatus.PENDING_PAYMENT);
  });

  it('refuse que le propriétaire réserve son propre bien', async () => {
    const { service, save } = buildService({ property: PROPERTY });
    await expect(service.create(dto(), HOST)).rejects.toBeInstanceOf(ForbiddenException);
    expect(save).not.toHaveBeenCalled();
  });

  it('refuse qu\'un membre de l\'agence réserve un bien de son agence', async () => {
    const agencyMember = { id: 'staff-1', role: UserRole.AGENCY_STAFF, organizationId: 'org-1' };
    const { service } = buildService({ property: PROPERTY });
    await expect(service.create(dto(), agencyMember)).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('BookingsService.expireUnpaidBookings', () => {
  it('annule les réservations impayées plus anciennes que le délai de paiement', async () => {
    const { service, updateBuilder } = buildService();
    const before = Date.now();
    const expired = await service.expireUnpaidBookings();

    expect(expired).toBe(2);
    expect(updateBuilder.set).toHaveBeenCalledWith({
      status: BookingStatus.CANCELLED,
      cancellationReason: PAYMENT_HOLD_EXPIRED_REASON,
    });
    expect(updateBuilder.where).toHaveBeenCalledWith('status = :status', { status: BookingStatus.PENDING_PAYMENT });
    const cutoff: Date = updateBuilder.andWhere.mock.calls[0][1].holdCutoff;
    expect(before - cutoff.getTime()).toBeGreaterThanOrEqual(30 * 60 * 1000 - 5);
  });
});
