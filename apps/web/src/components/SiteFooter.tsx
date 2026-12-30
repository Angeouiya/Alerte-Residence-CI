import React from 'react';
import Link from 'next/link';
import { ChevronDown, PhoneCall } from 'lucide-react';

const EXPLORE = [
  { href: '/recherche', label: 'Rechercher une résidence' },
  { href: '/mes-reservations', label: 'Suivi de mes réservations' },
  { href: '/proprietaire/annonces', label: 'Espace Propriétaires & Agences' },
  { href: '/abonnement', label: 'Tarifs & Abonnements' },
];

const HELP = [
  { href: '/questions-frequentes', label: 'Questions fréquentes' },
  { href: '/nous-contacter', label: 'Nous contacter' },
  { href: '/cgu', label: 'Conditions d\'utilisation' },
  { href: '/politique-de-confidentialite', label: 'Données personnelles' },
  { href: '/mentions-legales', label: 'Mentions légales' },
];

const EMERGENCY = [
  { label: 'SODECI — dépannage eau', number: '175' },
  { label: 'CIE — dépannage électricité', number: '179' },
  { label: 'Sapeurs-pompiers militaires', number: '180' },
  { label: 'Police secours', number: '170 / 111' },
  { label: 'SAMU Abidjan', number: '185' },
];

export function SiteFooter() {
  return (
    <footer className="bg-brand-950 text-brand-100/80 text-sm">
      {/* Téléphone : l'essentiel, replié */}
      <div className="lg:hidden px-4 pt-8 pb-6 space-y-5">
        <p className="font-display text-xl text-white tracking-tight">
          Alerte Résidence <span className="text-ivory-400">CI</span>
        </p>
        <details className="group border-y border-white/10">
          <summary className="flex items-center justify-between gap-3 py-3.5 text-white cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-ivory-400" strokeWidth={1.75} aria-hidden /> Urgences Côte d&apos;Ivoire
            </span>
            <ChevronDown className="w-4 h-4 text-brand-100/60 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="pb-4 space-y-2.5">
            {EMERGENCY.map((item) => (
              <li key={item.label} className="flex items-baseline justify-between gap-4">
                <span>{item.label}</span>
                <span className="text-white tabular-nums">{item.number}</span>
              </li>
            ))}
          </ul>
        </details>
        <ul className="flex flex-wrap gap-x-5 gap-y-2.5 text-[13px]">
          {HELP.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:text-white transition-colors">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-brand-100/60">© {new Date().getFullYear()} Alerte Résidence CI. Tous droits réservés. SHK.</p>
      </div>

      <div className="hidden lg:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-10">
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <p className="font-display text-2xl text-white tracking-tight">
              Alerte Résidence <span className="text-ivory-400">CI</span>
            </p>
            <p className="max-w-xs leading-relaxed">
              Résidences meublées en Côte d&apos;Ivoire. Disponibilité vérifiée, contact direct avec l&apos;hôte.
            </p>
          </div>

          <FooterColumn title="Explorer" className="lg:col-span-3">
            {EXPLORE.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Aide" className="lg:col-span-2">
            {HELP.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn
            title={
              <span className="inline-flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-ivory-400" strokeWidth={1.75} aria-hidden /> Urgences Côte d&apos;Ivoire
              </span>
            }
            className="col-span-2 lg:col-span-3"
          >
            {EMERGENCY.map((item) => (
              <li key={item.label} className="flex items-baseline justify-between gap-4">
                <span>{item.label}</span>
                <span className="text-white tabular-nums">{item.number}</span>
              </li>
            ))}
          </FooterColumn>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 text-xs text-brand-100/60">
          <p>© {new Date().getFullYear()} Alerte Résidence CI. Tous droits réservés. SHK.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className = '', children }: { title: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h3 className="text-white text-sm font-medium mb-4">{title}</h3>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}
