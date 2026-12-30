'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  Handshake,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { CI_COMMUNES } from '@alerte-residence/shared';
import { apiRequest } from '../lib/auth/api';
import { PropertyCard } from '../components/PropertyCard';
import { TypeTabs, type TypeFilter } from '../components/TypeTabs';
import { useDictionary } from '../lib/i18n/context';
import { homeDictionary } from '../lib/i18n/dictionaries/home';

export default function HomePage() {
  const router = useRouter();
  const t = useDictionary(homeDictionary);
  const [commune, setCommune] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [type, setType] = useState<TypeFilter>('all');
  const [featured, setFeatured] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    apiRequest(`/properties?limit=6${type === 'all' ? '' : `&type=${type}`}`)
      .then((data) => !cancelled && setFeatured(data.items || []))
      .catch(() => !cancelled && setFeatured([]))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [type]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (commune) params.set('commune', commune);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    router.push(`/recherche?${params.toString()}`);
  };

  const valueProps = [
    { icon: CalendarCheck, ...t.valueProps[0] },
    { icon: Handshake, ...t.valueProps[1] },
    { icon: BadgeCheck, ...t.valueProps[2] },
  ];

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* ───────── Accroche + recherche ───────── */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center lg:pt-4">
        {/* Photo — téléphone */}
        <div className="lg:hidden relative -mx-4 -mt-6 sm:mx-0 sm:mt-0">
          <div className="aspect-[5/4] sm:rounded-3xl overflow-hidden rounded-b-[2rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/villa-piscine.jpg" alt="" className="w-full h-full object-cover" />
          </div>
          <span className="absolute left-4 bottom-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-xs font-medium text-slate-900 shadow-card">
            <BadgeCheck className="w-4 h-4 text-brand-600" strokeWidth={1.75} aria-hidden /> {t.badgeVerified}
          </span>
        </div>

        <div className="lg:col-span-6 xl:col-span-6 space-y-6 sm:space-y-8">
          <div className="space-y-4 sm:space-y-5">
            <p className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-brand-800">
              <span className="w-1.5 h-1.5 rounded-full bg-ivory-500" aria-hidden />
              {t.eyebrow}
            </p>
            <h1 className="text-[2.1rem] leading-[1.08] sm:text-5xl xl:text-[3.6rem] xl:leading-[1.04] text-slate-900 text-balance">
              {t.heroTitle1} <em className="italic text-brand-700">{t.heroTitle2}</em>
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">{t.heroSubtitle}</p>
          </div>

          <form onSubmit={handleSearch} className="rounded-3xl bg-white border border-slate-200/80 shadow-card-hover p-2.5 sm:p-3 max-w-xl">
            <div className="grid grid-cols-2 gap-px rounded-2xl overflow-hidden bg-slate-200/80 border border-slate-200/80">
              <label className="col-span-2 bg-white px-4 py-2.5 flex items-center gap-3 focus-within:bg-sand-50">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0" strokeWidth={1.75} aria-hidden />
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] text-slate-500">{t.where}</span>
                  <select value={commune} onChange={(e) => setCommune(e.target.value)} className="w-full bg-transparent text-sm text-slate-900 outline-none -ml-1">
                    <option value="">{t.allCommunes}</option>
                    {CI_COMMUNES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
              <label className="bg-white px-4 py-2.5 flex items-center gap-3 focus-within:bg-sand-50">
                <CalendarDays className="hidden sm:block w-4 h-4 text-brand-600 shrink-0" strokeWidth={1.75} aria-hidden />
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] text-slate-500">{t.arrival}</span>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full bg-transparent text-sm text-slate-900 outline-none" />
                </span>
              </label>
              <label className="bg-white px-4 py-2.5 flex items-center gap-3 focus-within:bg-sand-50">
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] text-slate-500">{t.departure}</span>
                  <input type="date" value={checkOut} min={checkIn || undefined} onChange={(e) => setCheckOut(e.target.value)} className="w-full bg-transparent text-sm text-slate-900 outline-none" />
                </span>
              </label>
              <label className="col-span-2 bg-white px-4 py-2.5 flex items-center gap-3 focus-within:bg-sand-50">
                <Users className="w-4 h-4 text-brand-600 shrink-0" strokeWidth={1.75} aria-hidden />
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] text-slate-500">{t.travellers}</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-transparent text-sm text-slate-900 outline-none"
                  />
                </span>
              </label>
            </div>
            <button type="submit" className="btn-primary w-full mt-2.5 py-3.5 rounded-2xl text-[15px]">
              <Search className="w-4 h-4" aria-hidden />
              {t.search}
            </button>
          </form>
        </div>

        {/* Composition photo — ordinateur */}
        <div className="hidden lg:block lg:col-span-6 relative h-[600px]" aria-hidden>
          <div className="absolute right-0 top-0 w-[78%] h-full rounded-t-[999px] rounded-b-[2.5rem] overflow-hidden shadow-card-hover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/villa-piscine.jpg" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="absolute left-0 bottom-10 w-[44%] aspect-[4/5] rounded-[2rem] overflow-hidden border-[6px] border-sand-50 shadow-card-hover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/salon.jpg" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="absolute left-[6%] top-16 flex items-center gap-2 px-3.5 py-2 rounded-full bg-white shadow-card-hover text-[13px] font-medium text-slate-900">
            <BadgeCheck className="w-4 h-4 text-brand-600" strokeWidth={1.75} /> {t.badgeVerified}
          </div>
          <div className="absolute right-6 bottom-8 flex items-center gap-3 pl-3 pr-5 py-3 rounded-2xl bg-white shadow-card-hover">
            <span className="w-10 h-10 rounded-full bg-ivory-100 text-ivory-800 flex items-center justify-center">
              <Handshake className="w-5 h-5" strokeWidth={1.75} />
            </span>
            <span>
              <span className="block text-[13px] font-medium text-slate-900">{t.badgeRequestTitle}</span>
              <span className="block text-xs text-slate-500">{t.badgeRequestText}</span>
            </span>
          </div>
        </div>
      </section>

      {/* ───────── Engagements ───────── */}
      <section className="grid sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x divide-slate-200/80 border-y border-slate-200/80 py-7 sm:py-9">
        {valueProps.map((v) => (
          <div key={v.title} className="flex sm:flex-col gap-4 sm:gap-3 sm:px-8 first:sm:pl-0 last:sm:pr-0">
            <span className="w-10 h-10 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
              <v.icon className="w-5 h-5" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="space-y-1">
              <h3 className="text-[15px] font-medium text-slate-900">{v.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{v.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ───────── Annonces à la une ───────── */}
      <section className="space-y-5 sm:space-y-7">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl sm:text-4xl text-slate-900">{t.featuredTitle}</h2>
          <Link href="/recherche" className="shrink-0 text-sm font-medium text-brand-700 hover:text-brand-900 inline-flex items-center gap-1">
            {t.seeAll} <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
        </div>

        <TypeTabs value={type} onChange={setType} label={t.featuredTitle} />

        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl sm:rounded-3xl aspect-[3/4] sm:aspect-[4/5] animate-pulse bg-sand-100" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            {type === 'all' ? t.noListings : t.noListingsForType}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {featured.map((p, i) => (
              <PropertyCard key={p.id} property={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ───────── Comment ça marche ───────── */}
      <section className="-mx-4 sm:mx-0 sm:rounded-[2rem] bg-sand-100">
        <div className="px-4 sm:px-12 lg:px-14 py-12 sm:py-16 space-y-8 sm:space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-4xl text-slate-900">{t.howTitle}</h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">{t.howSubtitle}</p>
          </div>
          <ol className="grid md:grid-cols-3 gap-8 md:gap-10">
            {t.steps.map((step, i) => (
              <li key={step.title} className="flex md:flex-col gap-5 md:gap-4 md:border-t md:border-slate-900/15 md:pt-6">
                <span className="font-display text-4xl sm:text-5xl leading-none text-brand-700/80 tabular-nums w-12 md:w-auto shrink-0">0{i + 1}</span>
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-medium text-slate-900">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Communes ───────── */}
      <section className="space-y-5 sm:space-y-7">
        <h2 className="text-2xl sm:text-4xl text-slate-900">{t.communesTitle}</h2>
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          {CI_COMMUNES.map((c) => (
            <Link
              key={c.name}
              href={`/recherche?commune=${encodeURIComponent(c.name)}`}
              className="group inline-flex items-center gap-2 pl-3.5 pr-3 py-2 rounded-full bg-white border border-slate-200 text-sm text-slate-700 hover:border-brand-600 hover:text-brand-800 transition-colors"
            >
              {c.name}
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-brand-600 transition-colors" aria-hidden />
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── Propriétaires & agences ───────── */}
      <section className="grid lg:grid-cols-2 rounded-[2rem] overflow-hidden bg-brand-900 text-white">
        <div className="p-7 sm:p-12 lg:p-14 space-y-5 sm:space-y-6 flex flex-col justify-center">
          <p className="text-xs sm:text-[13px] text-ivory-300">{t.hostEyebrow}</p>
          <h2 className="text-[1.7rem] leading-tight sm:text-4xl text-white text-balance">{t.hostTitle}</h2>
          <p className="text-[15px] text-brand-100/90 leading-relaxed max-w-md">{t.hostText}</p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link href="/abonnement" className="btn-accent rounded-full px-6 py-3">
              {t.hostCta} <ArrowRight className="w-4 h-4" aria-hidden />
            </Link>
            <Link
              href="/inscription?type=proprietaire"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium text-white border border-white/25 hover:bg-white/10 transition-colors"
            >
              {t.hostCtaSecondary}
            </Link>
          </div>
        </div>
        <div className="relative min-h-[220px] lg:min-h-[420px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/maison-jardin.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
        </div>
      </section>
    </div>
  );
}
