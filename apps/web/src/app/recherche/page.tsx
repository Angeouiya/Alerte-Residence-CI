'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MapPin, Users, Search, Loader2, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../../lib/auth/api';
import { PropertyCard } from '../../components/PropertyCard';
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

  const [results, setResults] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const runSearch = () => {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (commune) params.set('commune', commune);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', String(guests));
    params.set('limit', '24');

    apiRequest(`/properties?${params.toString()}`)
      .then((data) => {
        setResults(data.items || []);
        setTotal(data.total || 0);
      })
      .catch(() => {
        setResults([]);
        setTotal(0);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="glass-panel p-4 flex flex-col lg:flex-row items-stretch gap-2">
        <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
          <select value={commune} onChange={(e) => setCommune(e.target.value)} className="w-full bg-transparent text-sm outline-none">
            <option value="">{t.allCommunes}</option>
            {CI_COMMUNES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="bg-transparent text-sm outline-none" />
        </div>

        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="bg-transparent text-sm outline-none" />
        </div>

        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 lg:w-36">
          <Users className="w-4 h-4 text-brand-600 shrink-0" />
          <input
            type="number"
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(parseInt(e.target.value, 10) || 1)}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <button type="submit" className="btn-accent px-6 py-2.5 justify-center">
          <Search className="w-4 h-4" />
          {t.filter}
        </button>
      </form>

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <SlidersHorizontal className="w-4 h-4 inline mr-1.5 text-brand-600" />
          {isLoading ? t.searching : t.resultsFound(total)}
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        </div>
      ) : results.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-slate-500">
          {t.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
