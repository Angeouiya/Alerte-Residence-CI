import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, CalendarCheck, Handshake } from 'lucide-react';

interface AuthShellProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Lien de retour affiché au-dessus du titre. */
  back?: { href: string; label: string };
  children: React.ReactNode;
}

const PROMISES = [
  { icon: CalendarCheck, text: 'Disponibilité vérifiée' },
  { icon: Handshake, text: 'Contact direct avec l\'hôte' },
  { icon: BadgeCheck, text: 'Propriétaires vérifiés' },
];

/**
 * Cadre commun des pages de connexion, d'inscription et de mot de passe :
 * le formulaire à gauche, une photo et les engagements de la plateforme à droite (ordinateur).
 * Sur téléphone, seul le formulaire s'affiche, comme un écran d'application.
 */
export function AuthShell({ title, subtitle, back, children }: AuthShellProps) {
  return (
    <div className="grid lg:grid-cols-2 gap-10 xl:gap-16 items-stretch max-w-6xl mx-auto animate-enter">
      <div className="w-full max-w-md mx-auto lg:mx-0 lg:justify-self-end flex flex-col justify-center py-2 sm:py-6 lg:py-10 space-y-7">
        <div className="space-y-3">
          {back && (
            <Link href={back.href} className="inline-flex items-center gap-1.5 text-[13px] text-slate-500 hover:text-slate-900 transition-colors">
              <ArrowLeft className="w-4 h-4" aria-hidden />
              {back.label}
            </Link>
          )}
          <h1 className="text-[2rem] leading-tight sm:text-4xl text-slate-900 dark:text-white text-balance">{title}</h1>
          {subtitle && <p className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">{subtitle}</p>}
        </div>
        {children}
      </div>

      <aside className="hidden lg:block relative min-h-[620px] rounded-[2rem] overflow-hidden" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/home/salon.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 space-y-6 text-white">
          <p className="font-display text-3xl leading-tight text-balance">Des résidences meublées, et un hôte que vous joignez directement.</p>
          <ul className="flex flex-wrap gap-2">
            {PROMISES.map((promise) => (
              <li key={promise.text} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-[13px]">
                <promise.icon className="w-4 h-4 text-ivory-300" strokeWidth={1.75} />
                {promise.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
