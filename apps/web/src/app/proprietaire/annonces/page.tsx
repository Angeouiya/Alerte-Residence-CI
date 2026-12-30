'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  PlusCircle,
  MapPin,
  Loader2,
  BedDouble,
  Eye,
  EyeOff,
  Check,
  X,
  BarChart3,
  Users,
  Trash2,
  Pencil,
  Sparkles,
  Star,
} from 'lucide-react';
import { RequireAuth } from '../../../components/RequireAuth';
import { BookingStatusBadge } from '../../../components/BookingStatusBadge';
import { BookingChat } from '../../../components/BookingChat';
import { ContactCard } from '../../../components/ContactCard';
import { PhotoCarousel } from '../../../components/PhotoCarousel';
import { PublishDeclarationModal } from '../../../components/PublishDeclarationModal';
import { useAuth } from '../../../lib/auth/context';
import { apiRequest } from '../../../lib/auth/api';
import { formatCfa, formatDateOnlyFr } from '../../../lib/utils';
import {
  UserRole,
  BookingStatus,
  BoostTier,
  BOOST_PRICING,
  PaymentMethod,
} from '@alerte-residence/shared';

const PAYMENT_METHODS: { id: PaymentMethod; label: string }[] = [
  { id: PaymentMethod.WAVE, label: 'Wave' },
  { id: PaymentMethod.ORANGE_MONEY, label: 'Orange Money' },
  { id: PaymentMethod.MTN_MOMO, label: 'MTN MoMo' },
  { id: PaymentMethod.MOOV_MONEY, label: 'Moov Money' },
];

function AnnoncesContent() {
  const { user } = useAuth();
  const [properties, setProperties] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [busyPropertyId, setBusyPropertyId] = useState<string | null>(null);
  const [declarationTarget, setDeclarationTarget] = useState<any | null>(null);
  const [boostTarget, setBoostTarget] = useState<any | null>(null);
  const [boostTier, setBoostTier] = useState<BoostTier>(BoostTier.BOOSTER);
  const [boostPaymentMethod, setBoostPaymentMethod] = useState<PaymentMethod>(PaymentMethod.WAVE);
  const [boostPhone, setBoostPhone] = useState(user?.phone || '');
  const [boostError, setBoostError] = useState<string | null>(null);
  const [isBoosting, setIsBoosting] = useState(false);

  const load = () => {
    Promise.all([apiRequest('/properties/mine'), apiRequest('/bookings/received')])
      .then(([props, received]) => {
        setProperties(props || []);
        setBookings(received || []);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const togglePublish = (property: any) => {
    if (property.status === 'published') {
      unpublish(property);
    } else {
      setDeclarationTarget(property);
    }
  };

  const unpublish = async (property: any) => {
    setBusyPropertyId(property.id);
    try {
      await apiRequest(`/properties/${property.id}/unpublish`, { method: 'POST' });
      load();
    } catch (err: any) {
      alert(err.message || 'Action impossible.');
    } finally {
      setBusyPropertyId(null);
    }
  };

  const confirmPublish = async () => {
    if (!declarationTarget) return;
    setBusyPropertyId(declarationTarget.id);
    try {
      await apiRequest(`/properties/${declarationTarget.id}/publish`, {
        method: 'POST',
        body: JSON.stringify({ declarationAccepted: true }),
      });
      setDeclarationTarget(null);
      load();
    } catch (err: any) {
      alert(err.message || 'Action impossible.');
    } finally {
      setBusyPropertyId(null);
    }
  };

  const deleteProperty = async (property: any) => {
    if (!window.confirm(`Supprimer définitivement l'annonce "${property.title}" ? Cette action est irréversible.`)) {
      return;
    }
    setBusyPropertyId(property.id);
    try {
      await apiRequest(`/properties/${property.id}`, { method: 'DELETE' });
      load();
    } catch (err: any) {
      alert(err.message || 'Suppression impossible.');
    } finally {
      setBusyPropertyId(null);
    }
  };

  const openBoost = (property: any) => {
    setBoostTarget(property);
    setBoostTier(BoostTier.BOOSTER);
    setBoostError(null);
  };

  const confirmBoost = async () => {
    if (!boostTarget) return;
    if (!boostPhone) {
      setBoostError('Veuillez renseigner le numéro Mobile Money pour le prélèvement.');
      return;
    }
    setIsBoosting(true);
    setBoostError(null);
    try {
      const res = await apiRequest(`/properties/${boostTarget.id}/boost`, {
        method: 'POST',
        body: JSON.stringify({
          propertyId: boostTarget.id,
          tier: boostTier,
          paymentMethod: boostPaymentMethod,
          phoneNumber: boostPhone,
        }),
      });
      if (res.paymentUrl && typeof window !== 'undefined') {
        window.location.href = res.paymentUrl;
      }
    } catch (err: any) {
      setBoostError(err.message || "Échec de l'initialisation du paiement.");
      setIsBoosting(false);
    }
  };

  const respondToBooking = async (bookingId: string, status: BookingStatus) => {
    setBusyBookingId(bookingId);
    try {
      await apiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      load();
    } catch (err: any) {
      alert(err.message || 'Action impossible.');
    } finally {
      setBusyBookingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 sm:pb-6 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-[1.75rem] leading-tight sm:text-4xl text-slate-900 dark:text-white">Mes annonces</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">Gérez vos biens et vos réservations reçues</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link href="/proprietaire/rapports" className="btn-secondary">
            <BarChart3 className="w-4 h-4" />
            Rapports de suivi
          </Link>
          {user?.role === UserRole.AGENCY_STAFF && (
            <Link href="/proprietaire/equipe" className="btn-secondary">
              <Users className="w-4 h-4" />
              Équipe
            </Link>
          )}
          <Link href="/proprietaire/annonces/nouvelle" className="btn-accent">
            <PlusCircle className="w-4 h-4" />
            Nouvelle annonce
          </Link>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl sm:text-2xl text-slate-900 dark:text-white">Vos biens ({properties.length})</h2>
        {properties.length === 0 ? (
          <div className="glass-card p-8 text-center text-sm text-slate-500">
            Vous n&apos;avez pas encore publié d&apos;annonce.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {properties.map((p) => (
              <div key={p.id} className="flex flex-col rounded-3xl bg-white border border-slate-200/70 overflow-hidden shadow-card">
                <div className="relative">
                  <PhotoCarousel photos={p.photos || []} alt={p.title} className="aspect-[16/10]" />
                  <span
                    className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/95 shadow-sm ${
                      p.status === 'published' ? 'text-brand-800' : 'text-slate-600'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${p.status === 'published' ? 'bg-brand-500' : 'bg-slate-400'}`} aria-hidden />
                    {p.status === 'published' ? 'Publiée' : p.status === 'draft' ? 'Brouillon' : 'Suspendue'}
                  </span>
                  {p.isBoosted && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/95 text-slate-900 shadow-sm">
                      <Star className="w-3 h-3 fill-ivory-500 text-ivory-500" aria-hidden /> En vedette
                    </span>
                  )}
                </div>
                <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden /> {p.commune}
                    </p>
                    <h3 className="font-medium text-[15px] leading-snug text-slate-900 dark:text-white line-clamp-2">{p.title}</h3>
                    <p className="text-sm text-slate-900">
                      <span className="font-semibold tabular-nums">{formatCfa(p.pricePerNightCfa)}</span>{' '}
                      <span className="text-xs text-slate-500">par nuit</span>
                    </p>
                  </div>

                  <div className="mt-auto space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <Link href={`/proprietaire/annonces/${p.id}/modifier`} className="btn-secondary !px-3 text-[13px]">
                        <Pencil className="w-3.5 h-3.5" aria-hidden /> Modifier
                      </Link>
                      <button
                        type="button"
                        disabled={busyPropertyId === p.id}
                        onClick={() => togglePublish(p)}
                        className={p.status === 'published' ? 'btn-secondary !px-3 text-[13px]' : 'btn-primary !px-3 text-[13px]'}
                      >
                        {p.status === 'published' ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" aria-hidden /> Dépublier
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" aria-hidden /> Publier
                          </>
                        )}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      {p.status === 'published' && (
                        <button
                          type="button"
                          onClick={() => openBoost(p)}
                          className="btn-secondary flex-1 !px-3 text-[13px] !bg-ivory-50 !border-ivory-300 !text-ivory-900 hover:!bg-ivory-100"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden /> Mettre en avant
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyPropertyId === p.id}
                        onClick={() => deleteProperty(p)}
                        className={`btn-secondary !px-3 text-[13px] !text-coast-600 ${p.status === 'published' ? '' : 'flex-1'}`}
                        aria-label={`Supprimer l'annonce ${p.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden />
                        {p.status !== 'published' && 'Supprimer'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl sm:text-2xl text-slate-900 dark:text-white">Demandes et réservations reçues ({bookings.length})</h2>
          <p className="text-[11px] text-slate-500">
            Acceptez ou refusez chaque demande, puis contactez le voyageur : le séjour se règle directement entre vous.
          </p>
        </div>
        {bookings.length === 0 ? (
          <div className="glass-card p-8 text-center text-sm text-slate-500">Aucune demande pour le moment.</div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="glass-card p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{b.property?.title}</h3>
                      <BookingStatusBadge status={b.status} />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {formatDateOnlyFr(b.checkInDate)} → {formatDateOnlyFr(b.checkOutDate)} · {b.guestsCount} voyageur(s)
                    </p>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="font-semibold text-brand-600 dark:text-brand-400">{formatCfa(b.totalAmountCfa)}</p>
                    {b.status === BookingStatus.PENDING && (
                      <div className="flex gap-1.5 justify-end">
                        <button
                          type="button"
                          disabled={busyBookingId === b.id}
                          onClick={() => respondToBooking(b.id, BookingStatus.CONFIRMED)}
                          className="btn-primary text-[11px] py-1.5 px-2.5"
                          title="Accepter la demande de réservation"
                        >
                          <Check className="w-3.5 h-3.5" /> Accepter
                        </button>
                        <button
                          type="button"
                          disabled={busyBookingId === b.id}
                          onClick={() => respondToBooking(b.id, BookingStatus.REJECTED)}
                          className="btn-secondary text-[11px] py-1.5 px-2.5 text-coast-600"
                          title="Refuser la demande de réservation"
                        >
                          <X className="w-3.5 h-3.5" /> Refuser
                        </button>
                      </div>
                    )}
                    {b.status === BookingStatus.CONFIRMED && (
                      <div className="flex gap-1.5 justify-end">
                        <button
                          type="button"
                          disabled={busyBookingId === b.id}
                          onClick={() => respondToBooking(b.id, BookingStatus.COMPLETED)}
                          className="btn-secondary text-[11px] py-1.5 px-2.5"
                          title="Marquer le séjour comme terminé"
                        >
                          <Check className="w-3.5 h-3.5" /> Terminer
                        </button>
                        <button
                          type="button"
                          disabled={busyBookingId === b.id}
                          onClick={() => respondToBooking(b.id, BookingStatus.CANCELLED)}
                          className="btn-secondary text-[11px] py-1.5 px-2.5 text-coast-600"
                          title="Annuler la réservation"
                        >
                          <X className="w-3.5 h-3.5" /> Annuler
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <ContactCard title="Contacter le voyageur" contact={b.guest} />

                <BookingChat bookingId={b.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      <PublishDeclarationModal
        open={!!declarationTarget}
        isSubmitting={busyPropertyId === declarationTarget?.id}
        onCancel={() => setDeclarationTarget(null)}
        onConfirm={confirmPublish}
      />

      {boostTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-panel max-w-md w-full p-6 space-y-5 relative">
            <button
              type="button"
              onClick={() => setBoostTarget(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-ivory-50 dark:bg-ivory-950/60 text-ivory-600 dark:text-ivory-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg text-slate-900 dark:text-white">Mettre en avant</h2>
                <p className="text-[11px] text-slate-500">{boostTarget.title}</p>
              </div>
            </div>

            {boostError && (
              <div className="p-2.5 rounded-lg bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 text-xs">
                {boostError}
              </div>
            )}

            <div className="space-y-2">
              {(Object.values(BoostTier) as BoostTier[]).map((tier) => {
                const pricing = BOOST_PRICING[tier];
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBoostTier(tier)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border-2 text-left transition-colors ${
                      boostTier === tier
                        ? 'border-ivory-500 bg-ivory-50 dark:bg-ivory-950/30'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{pricing.label}</p>
                      <p className="text-[11px] text-slate-500">En tête d&apos;affiche pendant {pricing.durationDays} jours</p>
                    </div>
                    <p className="text-sm font-semibold text-ivory-700 dark:text-ivory-400">{formatCfa(pricing.priceCfa)}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="label-text">Moyen de paiement</label>
              <div className="grid grid-cols-2 gap-1.5">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBoostPaymentMethod(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      boostPaymentMethod === m.id
                        ? 'bg-brand-50 border-brand-500 text-brand-800 dark:bg-brand-950 dark:text-brand-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-text">Numéro Mobile Money</label>
              <input
                type="tel"
                value={boostPhone}
                onChange={(e) => setBoostPhone(e.target.value)}
                className="input-field"
                placeholder="Ex: 0700000000"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setBoostTarget(null)} className="btn-secondary flex-1">
                Annuler
              </button>
              <button type="button" onClick={confirmBoost} disabled={isBoosting} className="btn-accent flex-1">
                {isBoosting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {isBoosting ? 'Redirection...' : 'Payer et booster'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProprietaireAnnoncesPage() {
  return (
    <RequireAuth allowedRoles={[UserRole.OWNER, UserRole.AGENCY_STAFF]}>
      <AnnoncesContent />
    </RequireAuth>
  );
}
