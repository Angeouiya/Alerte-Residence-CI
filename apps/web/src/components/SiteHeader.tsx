'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronDown,
  CircleUserRound,
  Home,
  KeyRound,
  LifeBuoy,
  LogIn,
  LogOut,
  Luggage,
  Mail,
  Menu,
  Plus,
  Search,
  X,
  type LucideIcon,
} from 'lucide-react';
import { UserRole } from '@alerte-residence/shared';
import { useAuth } from '../lib/auth/context';
import { useLanguage } from '../lib/i18n/context';
import { cn } from '../lib/utils';

interface NavItem {
  href: string;
  label: string;
  short?: string;
  icon: LucideIcon;
}

const ACCOUNT_TYPES = [
  { href: '/inscription?type=client', label: 'Voyageur', hint: 'Je cherche un logement', icon: Luggage },
  { href: '/inscription?type=proprietaire', label: 'Propriétaire', hint: 'Je loue mes biens', icon: KeyRound },
  { href: '/inscription?type=agence', label: 'Agence', hint: 'Je gère des biens pour des tiers', icon: Building2 },
];

const roleLabel = (role?: UserRole) => {
  switch (role) {
    case UserRole.AGENCY_STAFF:
      return 'Agence / Conciergerie';
    case UserRole.OWNER:
      return 'Propriétaire';
    default:
      return 'Voyageur';
  }
};

/** Ferme un menu quand on clique ailleurs ou qu'on appuie sur Échap. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

export function SiteHeader() {
  const pathname = usePathname() || '/';
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [accountOpen, setAccountOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHost = user?.role === UserRole.OWNER || user?.role === UserRole.AGENCY_STAFF;
  const accountRef = useDismiss(accountOpen, () => setAccountOpen(false));

  // Le menu se referme à chaque changement de page
  useEffect(() => {
    setAccountOpen(false);
    setSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  const search: NavItem = { href: '/recherche', label: 'Rechercher', icon: Search };
  const bookings: NavItem = { href: '/mes-reservations', label: 'Mes réservations', short: 'Réservations', icon: CalendarCheck };
  const listings: NavItem = { href: '/proprietaire/annonces', label: 'Mes annonces', short: 'Annonces', icon: Building2 };
  const dashboard: NavItem = { href: '/tableau-de-bord', label: 'Tableau de bord', icon: BarChart3 };
  const pro: NavItem = { href: '/abonnement', label: 'Espace Pro', icon: Briefcase };
  const help: NavItem = { href: '/questions-frequentes', label: 'Aide', icon: LifeBuoy };
  const home: NavItem = { href: '/', label: 'Accueil', icon: Home };
  const contact: NavItem = { href: '/nous-contacter', label: 'Nous contacter', icon: Mail };

  // Onglets de la barre du haut (ordinateur)
  const tabs: NavItem[] = isHost
    ? [search, bookings, listings, dashboard]
    : user
      ? [home, search, bookings, help]
      : [home, search, pro, help];

  // Onglets de la barre du bas (téléphone)
  const bottomTabs: NavItem[] = isHost ? [home, search, bookings, listings] : user ? [home, search, bookings] : [home, search, pro];

  // Liens secondaires : menu du compte et panneau mobile
  const secondary: NavItem[] = isHost ? [dashboard, pro, help, contact] : [pro, help, contact];

  const initial = user?.fullName?.trim().charAt(0).toUpperCase() || '';

  const languageSwitch = (
    <div className="inline-flex items-center rounded-full border border-slate-200 p-0.5 text-[11px] font-medium" role="group" aria-label="Langue">
      {(['fr', 'en'] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setLanguage(lang)}
          aria-pressed={language === lang}
          className={cn(
            'px-2 py-1 rounded-full uppercase transition-colors',
            language === lang ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900',
          )}
        >
          {lang}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b transition-shadow duration-300',
          scrolled ? 'border-slate-200/80 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.18)]' : 'border-transparent',
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-[72px] flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" aria-label="Alerte Résidence CI — accueil">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.png" alt="Alerte Résidence CI" className="h-8 lg:h-10 w-auto" />
          </Link>

          {/* Onglets — ordinateur */}
          <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-sand-100 border border-sand-200/70">
            {tabs.map((tab) => {
              const active = isActive(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap transition-all duration-200',
                    active
                      ? 'bg-white text-brand-800 shadow-[0_1px_2px_rgba(15,23,42,0.08),0_4px_10px_-4px_rgba(15,23,42,0.12)]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60',
                  )}
                >
                  <tab.icon className={cn('w-4 h-4', active ? 'text-brand-600' : 'text-slate-400')} strokeWidth={1.75} aria-hidden />
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 lg:gap-3">
            <div className="hidden sm:block">{languageSwitch}</div>

            {isHost && (
              <Link href="/proprietaire/annonces/nouvelle" className="hidden lg:inline-flex btn-accent px-4 py-2 text-[13px] rounded-full">
                <Plus className="w-4 h-4" aria-hidden /> Publier
              </Link>
            )}

            {/* Compte — ordinateur */}
            <div className="relative hidden lg:block" ref={accountRef}>
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all"
                >
                  <span className="w-8 h-8 rounded-full bg-brand-700 text-white text-xs font-medium flex items-center justify-center">{initial}</span>
                  <span className="text-[13px] font-medium text-slate-800 max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
                  <ChevronDown className={cn('w-3.5 h-3.5 text-slate-400 transition-transform', accountOpen && 'rotate-180')} aria-hidden />
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <Link href="/connexion" className="px-3.5 py-2 rounded-full text-[13px] font-medium text-slate-700 hover:bg-slate-100 transition-colors">
                    Connexion
                  </Link>
                  <button
                    type="button"
                    onClick={() => setAccountOpen((v) => !v)}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    className="btn-primary px-4 py-2 text-[13px] rounded-full"
                  >
                    Créer un compte
                    <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', accountOpen && 'rotate-180')} aria-hidden />
                  </button>
                </div>
              )}

              {accountOpen && (
                <div role="menu" className="absolute right-0 top-[calc(100%+10px)] w-72 bg-white border border-slate-200/80 rounded-2xl shadow-card-hover p-2 animate-fade-in">
                  {user ? (
                    <>
                      <div className="px-3 py-2.5">
                        <p className="text-sm font-medium text-slate-900 truncate">{user.fullName}</p>
                        <p className="text-xs text-slate-500">{roleLabel(user.role)}</p>
                      </div>
                      <div className="h-px bg-slate-100 my-1" />
                      {secondary.map((item) => (
                        <MenuLink key={item.href} item={item} />
                      ))}
                      <div className="h-px bg-slate-100 my-1" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-coast-600 hover:bg-coast-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden /> Se déconnecter
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="px-3 pt-2 pb-1.5 text-xs text-slate-500">Quel compte souhaitez-vous créer ?</p>
                      {ACCOUNT_TYPES.map((type) => (
                        <AccountTypeLink key={type.href} type={type} />
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Menu — téléphone */}
            <button
              type="button"
              onClick={() => setSheetOpen((v) => !v)}
              aria-expanded={sheetOpen}
              aria-label={sheetOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full border border-slate-200 text-slate-700"
            >
              {user ? (
                <span className="w-7 h-7 rounded-full bg-brand-700 text-white text-[11px] font-medium flex items-center justify-center">{initial}</span>
              ) : (
                <span className="w-7 h-7 rounded-full bg-sand-100 text-slate-600 flex items-center justify-center">
                  <CircleUserRound className="w-4 h-4" strokeWidth={1.75} aria-hidden />
                </span>
              )}
              {sheetOpen ? <X className="w-4 h-4" aria-hidden /> : <Menu className="w-4 h-4" aria-hidden />}
            </button>
          </div>
        </div>

        {/* Panneau — téléphone */}
        {sheetOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-5 space-y-1 animate-fade-in max-h-[calc(100dvh-3.5rem)] overflow-y-auto">
            {user && (
              <div className="flex items-center gap-3 px-3 py-2.5 mb-1 rounded-2xl bg-sand-100">
                <span className="w-10 h-10 rounded-full bg-brand-700 text-white text-sm font-medium flex items-center justify-center">{initial}</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{user.fullName}</p>
                  <p className="text-xs text-slate-500">{roleLabel(user.role)}</p>
                </div>
              </div>
            )}

            {isHost && (
              <Link href="/proprietaire/annonces/nouvelle" className="btn-accent w-full rounded-xl mb-1">
                <Plus className="w-4 h-4" aria-hidden /> Publier une annonce
              </Link>
            )}

            {secondary.map((item) => (
              <MenuLink key={item.href} item={item} />
            ))}

            {!user && (
              <>
                <div className="h-px bg-slate-100 my-2" />
                <p className="px-3 pb-1 text-xs text-slate-500">Créer un compte</p>
                {ACCOUNT_TYPES.map((type) => (
                  <AccountTypeLink key={type.href} type={type} />
                ))}
                <Link href="/connexion" className="btn-secondary w-full rounded-xl mt-2">
                  <LogIn className="w-4 h-4" aria-hidden /> Connexion
                </Link>
              </>
            )}

            <div className="flex items-center justify-between px-3 pt-3">
              <span className="text-xs text-slate-500">Langue</span>
              {languageSwitch}
            </div>

            {user && (
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl text-sm text-coast-600 hover:bg-coast-50 transition-colors"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden /> Se déconnecter
              </button>
            )}
          </div>
        )}
      </header>

      {/* Barre d'onglets — téléphone */}
      <nav
        aria-label="Navigation principale"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid h-16" style={{ gridTemplateColumns: `repeat(${bottomTabs.length + 1}, minmax(0, 1fr))` }}>
          {bottomTabs.map((tab) => (
            <BottomTab key={tab.href} href={tab.href} label={tab.short || tab.label} icon={tab.icon} active={isActive(tab.href) && !sheetOpen} />
          ))}
          {user ? (
            <BottomTab label="Compte" icon={CircleUserRound} active={sheetOpen} onClick={() => setSheetOpen((v) => !v)} />
          ) : (
            <BottomTab href="/connexion" label="Connexion" icon={LogIn} active={isActive('/connexion')} />
          )}
        </div>
      </nav>
    </>
  );
}

function MenuLink({ item }: { item: NavItem }) {
  return (
    <Link
      href={item.href}
      role="menuitem"
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-sand-100 hover:text-slate-900 transition-colors"
    >
      <item.icon className="w-4 h-4 text-slate-400" strokeWidth={1.75} aria-hidden />
      {item.label}
    </Link>
  );
}

function AccountTypeLink({ type }: { type: (typeof ACCOUNT_TYPES)[number] }) {
  return (
    <Link href={type.href} role="menuitem" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-sand-100 transition-colors">
      <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
        <type.icon className="w-4 h-4" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-slate-900">{type.label}</span>
        <span className="block text-xs text-slate-500">{type.hint}</span>
      </span>
    </Link>
  );
}

function BottomTab({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href?: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className={cn('flex items-center justify-center w-14 h-7 rounded-full transition-colors duration-200', active ? 'bg-brand-50 text-brand-700' : 'text-slate-500')}>
        <Icon className="w-5 h-5" strokeWidth={active ? 2 : 1.75} aria-hidden />
      </span>
      <span className={cn('text-[10.5px] leading-none', active ? 'text-brand-800 font-medium' : 'text-slate-500')}>{label}</span>
    </>
  );
  const className = 'flex flex-col items-center justify-center gap-1 focus:outline-none focus-visible:bg-sand-100';

  if (href) {
    return (
      <Link href={href} aria-current={active ? 'page' : undefined} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={className}>
      {content}
    </button>
  );
}
