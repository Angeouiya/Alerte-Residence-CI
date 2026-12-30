/**
 * Durée pendant laquelle une réservation non payée retient les dates d'un bien.
 * Passé ce délai, elle ne bloque plus le calendrier et elle est annulée automatiquement,
 * afin qu'une réservation jamais payée ne rende pas un bien indisponible indéfiniment.
 */
export const DEFAULT_PAYMENT_HOLD_MINUTES = 30;

export const PAYMENT_HOLD_EXPIRED_REASON = 'Délai de paiement dépassé';

export function getPaymentHoldMinutes(): number {
  const parsed = parseInt(process.env.BOOKING_PAYMENT_HOLD_MINUTES || '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_PAYMENT_HOLD_MINUTES;
}

/** Une réservation en attente de paiement créée avant cette date ne retient plus les dates. */
export function getPaymentHoldCutoff(now: Date = new Date()): Date {
  return new Date(now.getTime() - getPaymentHoldMinutes() * 60 * 1000);
}
