import { describe, it, expect, vi, afterEach } from 'vitest';
import { ForbiddenException, ServiceUnavailableException } from '@nestjs/common';

vi.mock('../../../database/entities', () => ({
  Payment: class Payment {},
  Subscription: class Subscription {},
  User: class User {},
  Organization: class Organization {},
  Booking: class Booking {},
  Notification: class Notification {},
  PropertyBoost: class PropertyBoost {},
}));

import { PaymentsService } from '../payments.service';
import { MockGateway } from '../gateways/mock.gateway';
import { CinetPayGateway } from '../gateways/cinetpay.gateway';

const ENV_KEYS = ['NODE_ENV', 'PAYMENT_DRIVER', 'ALLOW_MOCK_PAYMENTS_IN_PROD'] as const;
const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));

function buildService(env: Partial<Record<(typeof ENV_KEYS)[number], string>>) {
  for (const k of ENV_KEYS) delete process.env[k];
  Object.assign(process.env, env);

  const findOne = vi.fn().mockResolvedValue(null);
  const dataSource = { getRepository: () => ({ findOne, save: vi.fn() }) };
  const service = new PaymentsService(
    dataSource as any,
    new CinetPayGateway(),
    new MockGateway(),
    { log: vi.fn() } as any,
  );
  return { service, findOne };
}

describe('PaymentsService — passerelle simulée', () => {
  afterEach(() => {
    for (const k of ENV_KEYS) {
      if (savedEnv[k] === undefined) delete process.env[k];
      else process.env[k] = savedEnv[k];
    }
  });

  describe('en production sans consentement explicite', () => {
    const env = { NODE_ENV: 'production', PAYMENT_DRIVER: 'mock' };

    it('refuse le simulateur public', async () => {
      const { service, findOne } = buildService(env);
      await expect(service.simulateMockPayment('ARCI_X', true)).rejects.toBeInstanceOf(ForbiddenException);
      expect(findOne).not.toHaveBeenCalled();
    });

    it('rejette un webhook non signé sans toucher aux paiements', async () => {
      const { service, findOne } = buildService(env);
      const res = await service.handleWebhook({}, { cpm_trans_id: 'ARCI_X', status: 'ACCEPTED' });
      expect(res).toEqual({ status: 'rejected' });
      expect(findOne).not.toHaveBeenCalled();
    });

    it('bloque toute nouvelle opération payante', () => {
      const { service } = buildService(env);
      expect(() => service.assertPaymentsAvailable()).toThrow(ServiceUnavailableException);
    });

    it('ignore l\'ancien drapeau ALLOW_MOCK_PAYMENTS', async () => {
      const { service } = buildService(env);
      process.env.ALLOW_MOCK_PAYMENTS = 'true';
      try {
        await expect(service.simulateMockPayment('ARCI_X', true)).rejects.toBeInstanceOf(ForbiddenException);
      } finally {
        delete process.env.ALLOW_MOCK_PAYMENTS;
      }
    });
  });

  it('autorise le simulateur en production si ALLOW_MOCK_PAYMENTS_IN_PROD=true (démo)', async () => {
    const { service, findOne } = buildService({
      NODE_ENV: 'production',
      PAYMENT_DRIVER: 'mock',
      ALLOW_MOCK_PAYMENTS_IN_PROD: 'true',
    });
    expect(() => service.assertPaymentsAvailable()).not.toThrow();
    await expect(service.simulateMockPayment('ARCI_X', true)).resolves.toEqual({ status: 'not_found' });
    expect(findOne).toHaveBeenCalled();
  });

  it('autorise le simulateur en développement', async () => {
    const { service } = buildService({ NODE_ENV: 'development', PAYMENT_DRIVER: 'mock' });
    await expect(service.simulateMockPayment('ARCI_X', true)).resolves.toEqual({ status: 'not_found' });
  });

  it('refuse le simulateur quand la vraie passerelle CinetPay est active', async () => {
    const { service } = buildService({ NODE_ENV: 'development', PAYMENT_DRIVER: 'cinetpay' });
    await expect(service.simulateMockPayment('ARCI_X', true)).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('MockGateway — statut du paiement simulé', () => {
  const gateway = new MockGateway();

  it('traite un paiement simulé comme refusé quand le simulateur envoie REFUSED', async () => {
    const res = await gateway.verifyWebhook({}, { transactionReference: 'ARCI_X', status: 'REFUSED', cpm_trans_status: 'REFUSED' });
    expect(res.status).toBe('failed');
  });

  it('accepte aussi l\'ancien libellé FAILED', async () => {
    const res = await gateway.verifyWebhook({}, { transactionReference: 'ARCI_X', status: 'FAILED' });
    expect(res.status).toBe('failed');
  });

  it('valide un paiement simulé accepté', async () => {
    const res = await gateway.verifyWebhook({}, { transactionReference: 'ARCI_X', status: 'ACCEPTED', cpm_trans_status: 'ACCEPTED' });
    expect(res.status).toBe('success');
  });
});

describe('PaymentsService.handleWebhook — paiement d\'une réservation', () => {
  afterEach(() => {
    for (const k of ENV_KEYS) {
      if (savedEnv[k] === undefined) delete process.env[k];
      else process.env[k] = savedEnv[k];
    }
  });

  const minutesAgo = (m: number) => new Date(Date.now() - m * 60 * 1000);

  function buildWithBooking(booking: any, conflictingBooking: any = null) {
    for (const k of ENV_KEYS) delete process.env[k];
    process.env.PAYMENT_DRIVER = 'mock';

    const payment = { id: 'pay-1', bookingId: booking.id, booking, amountCfa: 54000, transactionReference: 'ARCI_BK_X' };
    const conflictQuery: any = {
      where: () => conflictQuery,
      andWhere: () => conflictQuery,
      getOne: vi.fn().mockResolvedValue(conflictingBooking),
    };
    const repo = {
      findOne: vi.fn().mockResolvedValue(payment),
      save: vi.fn(async (e: any) => e),
      create: (e: any) => e,
      createQueryBuilder: () => conflictQuery,
    };
    const audit = { log: vi.fn() };
    const service = new PaymentsService({ getRepository: () => repo } as any, new CinetPayGateway(), new MockGateway(), audit as any);
    return { service, audit, conflictQuery };
  }

  const booking = (overrides: any = {}) => ({
    id: 'booking-1',
    propertyId: 'prop-1',
    guestUserId: 'guest-1',
    checkInDate: '2027-06-10',
    checkOutDate: '2027-06-12',
    status: 'pending_payment',
    cancellationReason: null,
    createdAt: minutesAgo(5),
    property: { ownerId: 'host-1' },
    ...overrides,
  });

  const pay = (service: PaymentsService, status = 'ACCEPTED') =>
    service.handleWebhook({}, { transactionReference: 'ARCI_BK_X', status, cpm_trans_status: status });

  it('confirme une réservation payée dans le délai', async () => {
    const b = booking();
    const { service, conflictQuery } = buildWithBooking(b);
    await pay(service);
    expect(b.status).toBe('confirmed');
    expect(conflictQuery.getOne).not.toHaveBeenCalled();
  });

  it('ne crée pas de double réservation : paiement tardif alors que les dates ont été reprises', async () => {
    const b = booking({ createdAt: minutesAgo(120) });
    const { service, audit } = buildWithBooking(b, { id: 'booking-2' });
    await pay(service);
    expect(b.status).toBe('cancelled');
    expect(audit.log).toHaveBeenCalledWith(expect.objectContaining({ action: 'BOOKING_PAYMENT_NEEDS_REFUND' }));
  });

  it('confirme un paiement tardif si les dates sont restées libres, même après annulation automatique', async () => {
    const b = booking({ createdAt: minutesAgo(120), status: 'cancelled', cancellationReason: 'Délai de paiement dépassé' });
    const { service } = buildWithBooking(b, null);
    await pay(service);
    expect(b.status).toBe('confirmed');
    expect(b.cancellationReason).toBeNull();
  });

  it('ne réactive pas une réservation annulée par le voyageur ou l\'hôte', async () => {
    const b = booking({ status: 'cancelled', cancellationReason: 'Changement de programme' });
    const { service, audit } = buildWithBooking(b, null);
    await pay(service);
    expect(b.status).toBe('cancelled');
    expect(audit.log).toHaveBeenCalledWith(expect.objectContaining({ action: 'BOOKING_PAYMENT_NEEDS_REFUND' }));
  });

  it('n\'annule pas une réservation déjà confirmée si un refus est rejoué', async () => {
    const b = booking({ status: 'confirmed' });
    const { service } = buildWithBooking(b);
    await pay(service, 'REFUSED');
    expect(b.status).toBe('confirmed');
  });
});
