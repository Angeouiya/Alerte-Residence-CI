'use client';

import React from 'react';
import Link from 'next/link';
import { Bath, BedDouble, MapPin, Star, Users } from 'lucide-react';
import { PhotoCarousel } from './PhotoCarousel';
import { AmenityBadge } from './AmenityBadge';
import { formatCfa } from '../lib/utils';
import { useLanguage } from '../lib/i18n/context';

const LABELS = {
  fr: { perNight: 'par nuit', featured: 'En vedette', bedrooms: 'ch.', bathrooms: 'sdb', guests: 'pers.' },
  en: { perNight: 'per night', featured: 'Featured', bedrooms: 'bed.', bathrooms: 'bath.', guests: 'guests' },
};

/**
 * Carte d'annonce : les photos du bien défilent toutes seules, sans cliquer ;
 * un clic ouvre la fiche complète avec la galerie en grand.
 */
export function PropertyCard({ property, index = 0 }: { property: any; index?: number }) {
  const { language } = useLanguage();
  const t = LABELS[language] || LABELS.fr;
  const amenities: string[] = property.amenities || [];
  // Sur une carte, la vignette suffit : chargement plus rapide, surtout sur mobile
  const photos = (property.photos || []).map((photo: any) => ({ id: photo.id, url: photo.thumbnailUrl || photo.url }));

  return (
    <Link
      href={`/logement/${property.id}`}
      className="group flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
    >
      <div className="relative">
        <PhotoCarousel
          photos={photos}
          alt={property.title}
          className="aspect-[4/3]"
          startDelayMs={(index % 3) * 900}
          priority={index < 3}
        />
        {property.isBoosted && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/95 text-slate-900 shadow-sm">
            <Star className="w-3 h-3 fill-ivory-500 text-ivory-500" aria-hidden /> {t.featured}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 p-4 flex-1">
        <div className="space-y-1">
          <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden />
            {property.commune}
          </p>
          <h3 className="text-[15px] leading-snug font-medium text-slate-900 dark:text-white line-clamp-2">{property.title}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} aria-hidden />
            {property.bedrooms} {t.bedrooms}
          </span>
          {property.bathrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} aria-hidden />
              {property.bathrooms} {t.bathrooms}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} aria-hidden />
            {property.maxGuests} {t.guests}
          </span>
        </div>

        {amenities.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            {amenities.slice(0, 3).map((a) => (
              <AmenityBadge key={a} amenityKey={a} compact />
            ))}
            {amenities.length > 3 && <span className="text-xs text-slate-400">+{amenities.length - 3}</span>}
          </div>
        )}

        <p className="mt-auto pt-1 text-slate-900 dark:text-white">
          <span className="text-base font-medium tabular-nums">{formatCfa(property.pricePerNightCfa)}</span>{' '}
          <span className="text-xs text-slate-500">{t.perNight}</span>
        </p>
      </div>
    </Link>
  );
}
