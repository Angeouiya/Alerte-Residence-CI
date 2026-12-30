'use client';

import React, { useEffect, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MapPin, Users, Search, Loader2 } from 'lucide-react';
import { apiRequest } from '../../lib/auth/api';
import { PropertyCard } from '../../components/PropertyCard';
import { TypeTabs, type TypeFilter } from '../../components/TypeTabs';
import { useDictionary } from '../../lib/i18n/context';
import { rechercheDictionary } from '../../lib/i18n/dictionaries/recherche';
import { CI_COMMUNES } from '@alerte-residence/shared';

function RechercheContent() {
  const searchParams = useSearchParams();
  const t = useDictionary(rechercheDictionary);

  const [commune, setCommune] = useState(searchParams?.get('commune') || '');
  const [checkIn, setCheckIn] = useState(searchParams?.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams?.get('checkOut') || '');
  const [guests, setGuests] = useState(parseInt(searchParams?.get('guests') || '2', 10));

  const [type, setType] = useState<TypeFilter>('all');
  // Commune de la dernière recherche lancée (le titre ne change pas pendant qu'on modifie le filtre)
  const [searchedCommune, setSearchedCommune] = useState(commune);

  const [results, setResults] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Seule la réponse de la dernière recherche lancée est affichée
  const lastRequest = useRef(0);

  const runSearch = () => {
    const requestId = ++lastRequest.current;
    const isLatest = () => requestId === lastRequest.current;
    setIsLoading(true);
    const params = new URLSearchParams();
    if (commune) params.set('commune', commune);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    if (type !== 'all') params.set('type', type);
    params.set('limit', '24');
    setSearchedCommune(commune);

    apiRequest(`/properties?${params.toString()}`)
      .then((data) => {
        if (!isLatest()) return;
        setResults(data.items || []);
        setTotal(data.total || 0);
      })
      .catch(() => {
        if (!isLatest()) return;
        setResults([]);
        setTotal(0);
      })
      .finally(() => isLatest() && setIsLoading(false));
  };

  // Au chargement, puis à chaque changement d'onglet « type de bien »
  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const field = 'bg-white px-4 py-2.5 flex items-center gap-3 focus-within:bg-sand-50';
  const fieldLabel = 'block text-[11px] text-slate-500';
  const fieldInput = 'w-full bg-transparent text-sm text-slate-900 outline-none';

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="space-y-1.5">
        <h1 className="text-[1.75rem] leading-tight sm:text-4xl text-slate-900">{searchedCommune ? t.titleIn(searchedCommune) : t.title}</h1>
        <p className="text-sm text-slate-500" aria-live="polite">
          {isLoading ? t.searching : t.resultsFound(total)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl bg-white border border-slate-200/80 shadow-card p-2.5 flex flex-col lg:flex-row gap-2.5">
        <div className="flex-1 grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.8fr] gap-px rounded-2xl overflow-hidden bg-slate-200/80 border border-slate-200/80">
          <label className={`col-span-2 lg:col-span-1 ${field}`}>
            <MapPin className="w-4 h-4 text-brand-600 shrink-0" strokeWidth={1.75} aria-hidden />
            <span className="flex-1 min-w-0">
              <span className={fieldLabel}>{t.where}</span>
              <select value={commune} onChange={(e) => setCommune(e.target.value)} className={`${fieldInput} -ml-1`}>
                <option value="">{t.allCommunes}</option>
                {CI_COMMUNES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <label className={field}>
            <span className="flex-1 min-w-0">
              <span className={fieldLabel}>{t.arrival}</span>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={fieldInput} />
            </span>
          </label>
          <label className={field}>
            <span className="flex-1 min-w-0">
              <span className={fieldLabel}>{t.departure}</span>
              <input type="date" value={checkOut} min={checkIn || undefined} onChange={(e) => setCheckOut(e.target.value)} className={fieldInput} />
            </span>
          </label>
          <label className={`col-span-2 lg:col-span-1 ${field}`}>
            <Users className="w-4 h-4 text-brand-600 shrink-0" strokeWidth={1.75} aria-hidden />
            <span className="flex-1 min-w-0">
              <span className={fieldLabel}>{t.travellers}</span>
              <input type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(parseInt(e.target.value, 10) || 1)} className={fieldInput} />
            </span>
          </label>
        </div>
        <button type="submit" className="btn-primary px-7 py-3.5 rounded-2xl text-[15px]">
          <Search className="w-4 h-4" aria-hidden />
          {t.filter}
        </button>
      </form>

      <TypeTabs value={type} onChange={setType} label={t.types} />

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl sm:rounded-3xl aspect-[3/4] sm:aspect-[4/5] animate-pulse bg-sand-100" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">{t.noResults}</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {results.map((p, i) => (
            <PropertyCard key={p.id} property={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function RecherchePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        </div>
      }
    >
      <RechercheContent />
    </Suspense>
  );
}
